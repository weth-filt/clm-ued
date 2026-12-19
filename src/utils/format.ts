const DIGITS = ['không', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín'];
const SCALES = ['', 'nghìn', 'triệu', 'tỷ', 'nghìn tỷ', 'triệu tỷ'];

function readThreeDigits(num: number, showZeroHundred: boolean): string {
  const hundred = Math.floor(num / 100);
  const ten = Math.floor((num % 100) / 10);
  const unit = num % 10;
  let result = '';

  if (hundred > 0 || showZeroHundred) {
    result += `${DIGITS[hundred]} trăm`;
    if (ten === 0 && unit > 0) {
      result += ' linh';
    }
  }

  if (ten > 1) {
    result += (result ? ' ' : '') + `${DIGITS[ten]} mươi`;
    if (unit === 1) {
      result += ' mốt';
    } else if (unit === 5) {
      result += ' lăm';
    } else if (unit > 0) {
      result += ` ${DIGITS[unit]}`;
    }
  } else if (ten === 1) {
    result += (result ? ' ' : '') + 'mười';
    if (unit === 5) {
      result += ' lăm';
    } else if (unit > 0) {
      result += ` ${DIGITS[unit]}`;
    }
  } else if (unit > 0) {
    result += (result ? ' ' : '') + DIGITS[unit];
  }

  return result.trim();
}

export function numberToVietnameseWords(amount: number): string {
  if (!Number.isFinite(amount) || amount < 0) return '';
  const rounded = Math.round(amount);
  if (rounded === 0) return 'Không đồng chẵn';

  const groups: number[] = [];
  let remaining = rounded;
  while (remaining > 0) {
    groups.push(remaining % 1000);
    remaining = Math.floor(remaining / 1000);
  }

  const parts: string[] = [];
  for (let i = groups.length - 1; i >= 0; i--) {
    const g = groups[i];
    if (g === 0) continue;
    const showZeroHundred = i < groups.length - 1;
    const text = readThreeDigits(g, showZeroHundred);
    const scale = SCALES[i] ?? '';
    parts.push(`${text}${scale ? ' ' + scale : ''}`);
  }

  const sentence = parts.join(' ').replace(/\s+/g, ' ').trim();
  if (!sentence) return '';
  return sentence.charAt(0).toUpperCase() + sentence.slice(1) + ' đồng chẵn';
}

export function formatCurrencyVnd(value: number): string {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatNumberVi(value: number): string {
  return new Intl.NumberFormat('vi-VN').format(value);
}

export function formatDateVi(isoDate?: string): string {
  if (!isoDate) return '—';
  const datePart = isoDate.slice(0, 10);
  const [y, m, d] = datePart.split('-');
  if (!y || !m || !d) return isoDate;
  return `${d}/${m}/${y}`;
}

export function formatDateTimeVi(isoDateTime?: string): string {
  if (!isoDateTime) return '—';
  const d = new Date(isoDateTime);
  if (Number.isNaN(d.getTime())) return isoDateTime;
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
