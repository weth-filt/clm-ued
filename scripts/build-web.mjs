import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const BACKEND_DIR = path.join(ROOT_DIR, 'backend');
const FRONTEND_DIR = path.join(ROOT_DIR, 'frontend');
const npmCmd = process.platform === 'win32' ? 'npm.cmd' : 'npm';

function runStep(cwd, args, label) {
  console.log(`[BUILD] ${label}...`);
  const res = spawnSync(npmCmd, args, {
    cwd,
    stdio: 'inherit',
    shell: process.platform === 'win32',
  });
  if (res.status !== 0) {
    console.error(`[BUILD] Thất bại tại bước: ${label}`);
    process.exit(res.status ?? 1);
  }
}

if (!fs.existsSync(path.join(FRONTEND_DIR, 'node_modules'))) {
  runStep(FRONTEND_DIR, ['install'], 'Cài đặt thư viện frontend');
}

if (fs.existsSync(path.join(BACKEND_DIR, 'node_modules'))) {
  runStep(BACKEND_DIR, ['run', 'typecheck'], 'Kiểm tra TypeScript backend');
}

if (process.argv.includes('--typecheck-only')) {
  runStep(FRONTEND_DIR, ['exec', 'tsc', '--', '--noEmit'], 'Kiểm tra TypeScript frontend');
  process.exit(0);
}

runStep(FRONTEND_DIR, ['run', 'build'], 'Đóng gói ứng dụng Web frontend');

const srcDist = path.join(FRONTEND_DIR, 'dist');
const rootDist = path.join(ROOT_DIR, 'dist');
if (fs.existsSync(srcDist)) {
  fs.rmSync(rootDist, { recursive: true, force: true });
  fs.cpSync(srcDist, rootDist, { recursive: true });
  console.log('[BUILD] Đã đồng bộ bản build ra frontend/dist và dist/.');
}
