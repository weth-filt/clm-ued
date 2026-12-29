import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const PORT = Number(process.env.PHP_PORTAL_PORT || 8080);
const API = (process.env.CLM_API_BASE || 'http://127.0.0.1:4000').replace(/\/$/, '');
const dir = path.dirname(fileURLToPath(import.meta.url));
const app = express();

app.use(express.json({ limit: '100kb' }));
app.use('/portal-api', async (req, res) => {
  const target = req.url.split('?')[0];
  if (!/^\/(?:auth\/(?:login|logout|me)|admin\/(?:leadership-status|accounts(?:\/[a-zA-Z0-9_-]+(?:\/permission)?)?))$/.test(target)) {
    res.status(404).json({ message: 'Không tìm thấy API.' });
    return;
  }
  try {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (req.get('authorization')) headers.Authorization = req.get('authorization')!;
    const up = await fetch(API + '/api' + target, {
      method: req.method,
      headers,
      body: ['GET', 'HEAD'].includes(req.method) ? undefined : JSON.stringify(req.body ?? {}),
    });
    res.status(up.status).type('application/json').send(await up.text());
  } catch {
    res.status(502).json({ message: 'Không kết nối được CLM API.' });
  }
});

app.get('/ued-logo.webp', (_req, res) => res.sendFile(path.join(dir, 'ued-logo.webp')));
app.get('/admin.css', (_req, res) => res.sendFile(path.join(dir, 'admin.css')));
app.get('/admin.js', (_req, res) => res.sendFile(path.join(dir, 'admin.js')));
app.get('/', (_req, res) =>
  res
    .type('html')
    .send(fs.readFileSync(path.join(dir, 'admin.html'), 'utf8').replace('__API_BASE__', '/portal-api')),
);
app.listen(PORT, () => console.log(`Cổng quản trị Trường (PHP Sim): http://localhost:${PORT}`));
