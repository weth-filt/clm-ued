import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import crypto from 'node:crypto';
import express from 'express';
import cors from 'cors';
import {
  createAutoSeedState,
  DEFAULT_ORG_ID,
  HEMIS_DANH_MUC,
  type HemisCanBoHoSo,
  type HemisCanBoHopDong,
  type HemisToChuc,
  type HrDatabaseState,
} from './seedData';

const PORT = Number(process.env.HR_PORT || 4001);
const CURRENT_DIR = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(CURRENT_DIR, 'data');
const DATA_FILE = path.join(DATA_DIR, 'hr-database.json');

const ISSUED_TOKENS = new Map<string, { username: string; expiresAt: number }>();

function loadState(): HrDatabaseState {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(DATA_FILE)) {
    const initial = createAutoSeedState();
    fs.writeFileSync(DATA_FILE, JSON.stringify(initial, null, 2), 'utf-8');
    return initial;
  }
  return JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8')) as HrDatabaseState;
}

function saveState(state: HrDatabaseState) {
  state.lastUpdated = new Date().toISOString();
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(DATA_FILE, JSON.stringify(state, null, 2), 'utf-8');
}

let db: HrDatabaseState = loadState();

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

function requireBearerToken(
  req: express.Request,
  res: express.Response,
  next: express.NextFunction,
) {
  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
  const record = ISSUED_TOKENS.get(token);
  if (!token || !record || record.expiresAt < Date.now()) {
    res.status(401).json({
      success: false,
      message: '401 Unauthorized: Thiếu hoặc hết hạn Bearer Access Token (/connect/token).',
    });
    return;
  }
  next();
}

function lookupLabel(dictKey: string, id: string): string {
  const list = HEMIS_DANH_MUC[dictKey] || [];
  return list.find((item) => item.Id === id || item.MA === id || item.Code === id)?.TEN ?? id;
}

function enrichStaff(state: HrDatabaseState) {
  const unitMap = new Map(state._CO_CAU_TO_CHUC.map((u) => [u.Id, u]));
  return state._CANBO_HOSO.map((cb) => {
    const unit = unitMap.get(cb.MA_PHONG_BAN);
    const degreeLabel = lookupLabel('DM_TRINH_DO_DAO_TAO', cb.TRINH_DO_DAO_TAO_ID);
    const sciTitle = lookupLabel('DM_CHUC_DANH_KHOA_HOC', cb.CHUC_DANH_KHOA_HOC);
    const positionLabel = lookupLabel('DM_CHUC_VU', cb.CHUC_VU_ID);
    const prefix =
      cb.CHUC_DANH_KHOA_HOC === 'cdkh-pgs'
        ? 'PGS.TS.'
        : cb.CHUC_DANH_KHOA_HOC === 'cdkh-gs'
          ? 'GS.TS.'
          : cb.TRINH_DO_DAO_TAO_ID === 'td-ts'
            ? 'TS.'
            : cb.TRINH_DO_DAO_TAO_ID === 'td-ths'
              ? 'ThS.'
              : 'CN.';
    return {
      ...cb,
      fullName: `${cb.HO_DEM} ${cb.TEN_GOI}`.trim(),
      displayName: `${prefix} ${cb.HO_DEM} ${cb.TEN_GOI}`.trim(),
      unitName: unit?.TEN_TO_CHUC ?? cb.MA_PHONG_BAN,
      unitCode: unit?.MA_TO_CHUC_ID ?? cb.MA_PHONG_BAN,
      degreeLabel,
      sciTitleLabel: sciTitle,
      positionLabel,
    };
  });
}

// =========================================================================
// 1. CHUAN API HEMIS V2.0 (BO GD&DT)
// =========================================================================

// II.1 POST /connect/token (OAuth2 Resource Owner Password Credentials)
app.post('/connect/token', (req, res) => {
  const { grant_type, username, password, client_id } = req.body ?? {};
  if (grant_type !== 'password' || !username || !password) {
    res.status(400).json({
      error: 'invalid_request',
      error_description: 'Yêu cầu grant_type=password, username và password.',
    });
    return;
  }
  const token = `hemis_${crypto.randomBytes(24).toString('hex')}`;
  ISSUED_TOKENS.set(token, {
    username: String(username),
    expiresAt: Date.now() + 900000 * 1000,
  });
  res.json({
    access_token: token,
    expires_in: 900000,
    token_type: 'Bearer',
    scope: 'openid profile email',
    client_id: client_id || 'password',
  });
});

// II.2 POST /gwdev/danhmuc/v5/:dmName/getDanhMucHEMIS
app.post('/gwdev/danhmuc/v5/:dmName/getDanhMucHEMIS', requireBearerToken, (_req, res) => {
  res.json({
    success: true,
    message: 'Lấy danh mục dùng chung HEMIS thành công.',
    data: HEMIS_DANH_MUC,
  });
});

// II.6 POST /gwdev/dongbodulieubeta/v5/co_so_giao_duc_input/db3/:DON_VI_ID/:IdKey
app.post(
  '/gwdev/dongbodulieubeta/v5/co_so_giao_duc_input/db3/:donViId/:idKey',
  requireBearerToken,
  (req, res) => {
    const { donViId, idKey } = req.params;
    if (donViId !== db.orgId) {
      res.status(403).json({
        success: false,
        code: 'ERR_ACCESS_DENIED',
        message: `DON_VI_ID (${donViId}) không thuộc quyền quản lý của kho ${db.orgId}.`,
      });
      return;
    }

    const body = req.body ?? {};
    const orgs: HemisToChuc[] = Array.isArray(body._CO_CAU_TO_CHUC) ? body._CO_CAU_TO_CHUC : [];
    const staff: HemisCanBoHoSo[] = Array.isArray(body._CANBO_HOSO) ? body._CANBO_HOSO : [];
    const contractsLd: HemisCanBoHopDong[] = Array.isArray(body._CANBO_HOSO_HOPDONG)
      ? body._CANBO_HOSO_HOPDONG
      : [];
    const contractsTg: HemisCanBoHopDong[] = Array.isArray(body._CANBO_HOSO_HOPDONG_THINHGIANG)
      ? body._CANBO_HOSO_HOPDONG_THINHGIANG
      : [];

    for (const org of orgs) {
      const idx = db._CO_CAU_TO_CHUC.findIndex((o) => o.Id === org.Id);
      if (idx >= 0) db._CO_CAU_TO_CHUC[idx] = org;
      else db._CO_CAU_TO_CHUC.push(org);
    }
    for (const cb of staff) {
      const idx = db._CANBO_HOSO.findIndex((c) => c.Id === cb.Id || c.MA_CAN_BO === cb.MA_CAN_BO);
      if (idx >= 0) db._CANBO_HOSO[idx] = cb;
      else db._CANBO_HOSO.push(cb);
    }
    for (const hd of contractsLd) {
      const idx = db._CANBO_HOSO_HOPDONG.findIndex((h) => h.Id === hd.Id);
      if (idx >= 0) db._CANBO_HOSO_HOPDONG[idx] = hd;
      else db._CANBO_HOSO_HOPDONG.push(hd);
    }
    for (const hdtg of contractsTg) {
      const idx = db._CANBO_HOSO_HOPDONG_THINHGIANG.findIndex((h) => h.Id === hdtg.Id);
      if (idx >= 0) db._CANBO_HOSO_HOPDONG_THINHGIANG[idx] = hdtg;
      else db._CANBO_HOSO_HOPDONG_THINHGIANG.push(hdtg);
    }

    if (orgs.length > 0 || staff.length > 0) {
      db.isAutoGeneratedSeed = false;
    }

    const logEntry = {
      idKey: String(idKey),
      donViId: String(donViId),
      domainConnect: String(body.DomainConnect || 'clm-ued'),
      timestamp: new Date().toISOString(),
      counts: {
        _CO_CAU_TO_CHUC: orgs.length,
        _CANBO_HOSO: staff.length,
        _CANBO_HOSO_HOPDONG: contractsLd.length,
        _CANBO_HOSO_HOPDONG_THINHGIANG: contractsTg.length,
      },
    };
    db.db3SyncLogs.unshift(logEntry);
    saveState(db);

    res.json({
      success: true,
      message: 'Đồng bộ dữ liệu đội ngũ & hợp đồng (db3) thành công.',
      data: logEntry,
    });
  },
);

// II.3 POST /gwdev/dongbodulieubeta/v5/co_so_giao_duc_input/db16/:DON_VI_ID/:IKS/:PH
app.post(
  '/gwdev/dongbodulieubeta/v5/co_so_giao_duc_input/db16/:donViId/:iks/:ph',
  requireBearerToken,
  (req, res) => {
    const { donViId, iks, ph } = req.params;
    if (donViId !== db.orgId) {
      res.status(401).json({
        success: false,
        message: '401 Unauthorized: DON_VI_ID không thuộc quyền quản lý.',
      });
      return;
    }
    if (db.db16XmlLogs.some((x) => x.iks === iks)) {
      res.status(409).json({
        success: false,
        message: `Dữ liệu đã tồn tại (IKS ${iks} đã đồng bộ trước đó).`,
      });
      return;
    }

    const xml = String(req.body?.xmlContent || '');
    const k1Match = xml.match(/<k1>([^<]+)<\/k1>/);
    const k2Match = xml.match(/<k2>([^<]+)<\/k2>/);
    const sigMatch = xml.match(/<Signature[\s\S]*<\/Signature>/);
    const subjMatch = xml.match(/<X509SubjectName>([^<]+)<\/X509SubjectName>/);
    const timeMatch = xml.match(/<SigningTime>([^<]+)<\/SigningTime>/);

    const k1 = k1Match?.[1] ?? '';
    const k2 = k2Match?.[1] ?? '';
    if (!xml.includes('Id="data"') || k1 + k2 !== iks || !sigMatch) {
      res.status(400).json({
        success: false,
        message:
          'XML không hợp lệ theo chuẩn HEMIS II.3.4: cần DuLieuKySo Id="data", k1+k2 == IKS và thẻ KySo/Signature.',
      });
      return;
    }

    const entry = {
      iks: String(iks),
      donViId: String(donViId),
      ph: String(ph),
      k1,
      k2,
      signingTime: timeMatch?.[1] ?? new Date().toISOString().slice(0, 19),
      signerSubject: subjMatch?.[1] ?? 'CN=Truong DH Su pham - DH Da Nang',
      timestamp: new Date().toISOString(),
      xmlPreview: xml.slice(0, 600),
    };
    db.db16XmlLogs.unshift(entry);
    saveState(db);

    res.json({
      success: true,
      message: `Tiếp nhận gói XML ký số (${ph}) thành công.`,
      data: entry,
    });
  },
);

// =========================================================================
// 2. QUAN TRI KHO DU LIEU DOC LAP (CHO ADMIN / DON VI KHAC TRO TOI)
// =========================================================================

app.get('/api/hr/health', (_req, res) => {
  const counts = {
    units: db._CO_CAU_TO_CHUC.length,
    totalStaff: db._CANBO_HOSO.length,
    doctors: db._CANBO_HOSO.filter((c) => c.TRINH_DO_DAO_TAO_ID === 'td-ts').length,
    masters: db._CANBO_HOSO.filter((c) => c.TRINH_DO_DAO_TAO_ID === 'td-ths').length,
    bachelors: db._CANBO_HOSO.filter((c) => c.TRINH_DO_DAO_TAO_ID === 'td-dh').length,
    contractsSynced: db._CANBO_HOSO_HOPDONG.length + db._CANBO_HOSO_HOPDONG_THINHGIANG.length,
  };
  res.json({
    ok: true,
    service: 'External HR & Unit Repository (HEMIS V2.0 Compatible)',
    orgId: db.orgId,
    orgName: db.orgName,
    isAutoGeneratedSeed: db.isAutoGeneratedSeed,
    lastUpdated: db.lastUpdated,
    counts,
  });
});

app.get('/api/hr/units', (_req, res) => {
  res.json({
    orgId: db.orgId,
    orgName: db.orgName,
    units: db._CO_CAU_TO_CHUC,
  });
});

app.get('/api/hr/staff', (req, res) => {
  const q = String(req.query.q || '').trim().toLowerCase();
  const degree = String(req.query.degree || 'all');
  const unitId = String(req.query.unitId || 'all');

  let list = enrichStaff(db);
  if (degree !== 'all') {
    list = list.filter((s) => s.TRINH_DO_DAO_TAO_ID === degree);
  }
  if (unitId !== 'all') {
    list = list.filter((s) => s.MA_PHONG_BAN === unitId);
  }
  if (q) {
    list = list.filter(
      (s) =>
        s.displayName.toLowerCase().includes(q) ||
        s.MA_CAN_BO.toLowerCase().includes(q) ||
        s.EMAIL.toLowerCase().includes(q) ||
        s.unitName.toLowerCase().includes(q),
    );
  }

  res.json({
    orgId: db.orgId,
    orgName: db.orgName,
    isAutoGeneratedSeed: db.isAutoGeneratedSeed,
    staff: list,
  });
});

app.get('/api/hr/sync-logs', (_req, res) => {
  res.json({
    db3SyncLogs: db.db3SyncLogs,
    db16XmlLogs: db.db16XmlLogs,
    syncedContracts: [
      ...db._CANBO_HOSO_HOPDONG,
      ...db._CANBO_HOSO_HOPDONG_THINHGIANG,
    ],
  });
});

app.get('/api/hr/export', (_req, res) => {
  res.json(db);
});

app.post('/api/hr/seed', (_req, res) => {
  db = createAutoSeedState();
  saveState(db);
  res.json({
    ok: true,
    message: 'Đã tự sinh lại kho dữ liệu nhân sự & đơn vị mẫu chuẩn HEMIS.',
    isAutoGeneratedSeed: db.isAutoGeneratedSeed,
    totalStaff: db._CANBO_HOSO.length,
  });
});

app.delete('/api/hr/clear', (_req, res) => {
  db._CO_CAU_TO_CHUC = [];
  db._CANBO_HOSO = [];
  db._CANBO_HOSO_HOPDONG = [];
  db._CANBO_HOSO_HOPDONG_THINHGIANG = [];
  db.isAutoGeneratedSeed = false;
  saveState(db);
  res.json({
    ok: true,
    message: 'Đã xóa toàn bộ dữ liệu tự sinh. Kho nhân sự đang trống để sẵn sàng nạp dữ liệu thật.',
    isAutoGeneratedSeed: false,
  });
});

app.post('/api/hr/import', (req, res) => {
  const payload = req.body ?? {};
  const today = new Date().toISOString().slice(0, 10);
  const orgId = String(payload.orgId || db.orgId || DEFAULT_ORG_ID);
  const orgName = String(payload.orgName || db.orgName);

  const incomingUnits: HemisToChuc[] = Array.isArray(payload._CO_CAU_TO_CHUC)
    ? payload._CO_CAU_TO_CHUC
    : Array.isArray(payload.units)
      ? payload.units.map((u: { id?: string; code?: string; name: string }, i: number) => ({
          Id: u.id || `unit-imp-${i + 1}`,
          Created: today,
          Modified: today,
          DON_VI_ID: orgId,
          PARENT_ID: null,
          MA_CAP_CHA: null,
          MA_TO_CHUC_ID: u.code || `DV${i + 1}`,
          TEN_TO_CHUC: u.name,
          LOAI_DON_VI_ID: 'PHONG',
          SO_QUYET_DINH: 'IMPORT',
          NGAY_RA_QD: today,
          TRANG_THAI: 'HOAT_DONG',
          MA_DINH_DANH_DIEN_TU: u.code || `DV${i + 1}`,
        }))
      : [];

  const incomingStaff: HemisCanBoHoSo[] = Array.isArray(payload._CANBO_HOSO)
    ? payload._CANBO_HOSO
    : Array.isArray(payload.staff)
      ? payload.staff.map(
          (
            s: {
              id?: string;
              code?: string;
              fullName: string;
              email: string;
              phone?: string;
              cccd?: string;
              unitId?: string;
              degree?: string;
              position?: string;
            },
            i: number,
          ) => {
            const parts = String(s.fullName || 'Cán bộ Mới').trim().split(/\s+/);
            const tenGoi = parts.pop() || 'Mới';
            const hoDem = parts.join(' ') || 'Nguyễn';
            const deg = (s.degree || 'ThS').toUpperCase();
            const degreeId = deg === 'TS' ? 'td-ts' : deg === 'THS' ? 'td-ths' : 'td-dh';
            const pos = (s.position || 'GV').toUpperCase();
            const posId =
              pos === 'HT'
                ? 'cv-ht'
                : pos === 'PHT'
                  ? 'cv-pht'
                  : pos === 'TP'
                    ? 'cv-tp'
                    : pos === 'TK'
                      ? 'cv-tk'
                      : pos === 'CV'
                        ? 'cv-cv'
                        : 'cv-gv';
            return {
              Id: s.id || `cb-imp-${Date.now()}-${i + 1}`,
              Created: today,
              Modified: today,
              CCCD: s.cccd || `04809000${String(1000 + i)}`,
              HO_DEM: hoDem,
              TEN_GOI: tenGoi,
              NGAY_SINH: '1988-01-01',
              DAN_TOC_ID: '01',
              GIOI_TINH_ID: 'NAM',
              QUOC_TICH_ID: 'VN',
              DON_VI_ID: orgId,
              MA_CAN_BO: s.code || `IMP-${String(i + 1).padStart(3, '0')}`,
              EMAIL: s.email,
              DIEN_THOAI: s.phone || '0905000000',
              TRANG_THAI_CAN_BO_ID: 'ttcb-1',
              CHUC_DANH_NGHE_NGHIEP: 'cdgv-gv',
              CHUC_DANH_GIANG_VIEN: 'cdgv-gv',
              CHUC_VU_ID: posId,
              MA_PHONG_BAN: s.unitId || incomingUnits[0]?.Id || db._CO_CAU_TO_CHUC[0]?.Id || 'unit-1',
              TRINH_DO_DAO_TAO_ID: degreeId,
              CHUC_DANH_KHOA_HOC: 'cdkh-none',
              IS_VIEN_CHUC: true,
              TEN_CHUYEN_NGANH: 'Chuyên ngành chuẩn hóa',
              NGAY_TUYEN_DUNG: today,
            };
          },
        )
      : [];

  if (incomingUnits.length === 0 && incomingStaff.length === 0) {
    res.status(400).json({
      ok: false,
      message: 'Payload không có dữ liệu _CO_CAU_TO_CHUC / _CANBO_HOSO hoặc units / staff.',
    });
    return;
  }

  db.orgId = orgId;
  db.orgName = orgName;
  if (payload.replaceAll) {
    db._CO_CAU_TO_CHUC = incomingUnits;
    db._CANBO_HOSO = incomingStaff;
  } else {
    for (const u of incomingUnits) {
      if (!db._CO_CAU_TO_CHUC.some((x) => x.Id === u.Id)) db._CO_CAU_TO_CHUC.push(u);
    }
    for (const s of incomingStaff) {
      if (!db._CANBO_HOSO.some((x) => x.Id === s.Id || x.EMAIL === s.EMAIL)) db._CANBO_HOSO.push(s);
    }
  }
  db.isAutoGeneratedSeed = false;
  saveState(db);

  res.json({
    ok: true,
    message: `Đã nạp ${incomingUnits.length} đơn vị và ${incomingStaff.length} hồ sơ cán bộ vào Kho Dữ liệu Độc lập.`,
    isAutoGeneratedSeed: false,
    counts: {
      units: db._CO_CAU_TO_CHUC.length,
      staff: db._CANBO_HOSO.length,
    },
  });
});

app.listen(PORT, () => {
  console.log(`[External HR Store - HEMIS V2.0] running on http://localhost:${PORT}`);
});
