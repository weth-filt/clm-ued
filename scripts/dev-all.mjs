import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const BACKEND_DIR = path.join(ROOT_DIR, 'backend');
const FRONTEND_DIR = path.join(ROOT_DIR, 'frontend');
const npmCmd = process.platform === 'win32' ? 'npm.cmd' : 'npm';

function ensureInstalled(dir, label) {
  const modulesDir = path.join(dir, 'node_modules');
  if (!fs.existsSync(modulesDir)) {
    console.log(`[SETUP] Đang cài đặt thư viện cho ${label} (${dir})...`);
    const res = spawnSync(npmCmd, ['install'], {
      cwd: dir,
      stdio: 'inherit',
      shell: process.platform === 'win32',
    });
    if (res.status !== 0) {
      console.error(`[SETUP] Cài đặt ${label} thất bại (mã lỗi ${res.status}).`);
      process.exit(res.status ?? 1);
    }
  }
}

ensureInstalled(BACKEND_DIR, 'backend');
ensureInstalled(FRONTEND_DIR, 'frontend');

if (process.argv.includes('--install-only')) {
  console.log('[SETUP] Đã cài đặt đầy đủ thư viện cho cả backend/ và frontend/.');
  process.exit(0);
}

const services = [
  {
    name: 'HR  :4001',
    color: '\x1b[36m',
    cwd: BACKEND_DIR,
    args: ['run', 'dev:hr'],
  },
  {
    name: 'API :4000',
    color: '\x1b[32m',
    cwd: BACKEND_DIR,
    args: ['run', 'dev:api'],
  },
  {
    name: 'PHP :8080',
    color: '\x1b[33m',
    cwd: BACKEND_DIR,
    args: ['run', 'dev:php'],
  },
  {
    name: 'WEB :5173',
    color: '\x1b[35m',
    cwd: FRONTEND_DIR,
    args: ['run', 'dev'],
  },
];

const RESET = '\x1b[0m';
const children = [];
let shuttingDown = false;

console.log('======================================================================');
console.log('  CLM-UED HỢP NHẤT — KHỞI ĐỘNG ĐỒNG THỜI TOÀN BỘ HỆ THỐNG');
console.log('  • Web Hợp nhất (6 Vai trò):  http://localhost:5173');
console.log('  • CLM Core REST API:         http://localhost:4000/api/health');
console.log('  • Kho Nhân sự HEMIS V2.0:    http://localhost:4001/api/hr/health');
console.log('  • Cổng Trường độc lập (PHP): http://localhost:8080');
console.log('======================================================================');

function pipeLines(stream, prefix, isErr = false) {
  let buffer = '';
  stream.on('data', (chunk) => {
    buffer += chunk.toString();
    const lines = buffer.split(/\r?\n/);
    buffer = lines.pop() ?? '';
    for (const line of lines) {
      if (!line.trim()) continue;
      const out = `${prefix} ${line}\n`;
      if (isErr) process.stderr.write(out);
      else process.stdout.write(out);
    }
  });
}

for (const svc of services) {
  const child = spawn(npmCmd, svc.args, {
    cwd: svc.cwd,
    env: {
      ...process.env,
      CLM_ADMIN_USERNAME: process.env.CLM_ADMIN_USERNAME || 'admin',
      CLM_ADMIN_PASSWORD: process.env.CLM_ADMIN_PASSWORD || 'UED@Admin2026',
    },
    stdio: ['ignore', 'pipe', 'pipe'],
    shell: process.platform === 'win32',
  });

  const prefix = `${svc.color}[${svc.name}]${RESET}`;
  pipeLines(child.stdout, prefix, false);
  pipeLines(child.stderr, prefix, true);

  child.on('exit', (code) => {
    if (!shuttingDown && code !== 0 && code !== null) {
      console.error(`${prefix} Dừng bất thường với mã ${code}.`);
    }
  });

  children.push(child);
}

function shutdown() {
  if (shuttingDown) return;
  shuttingDown = true;
  console.log('\n[CLM-UED] Đang đóng toàn bộ tiến trình...');
  for (const child of children) {
    try {
      child.kill('SIGTERM');
    } catch {
      // ignore
    }
  }
  setTimeout(() => process.exit(0), 400);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
