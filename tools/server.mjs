// npm run hra: pustí hru z web/ na http://localhost:8080 (jen pro tento počítač)
import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const W = path.join(path.dirname(fileURLToPath(import.meta.url)), '../web'),
  PORT = +process.env.PORT || 8080,
  TYP = {
    html: 'text/html; charset=utf-8',
    js: 'text/javascript',
    json: 'application/json',
    jpg: 'image/jpeg',
    webp: 'image/webp',
    svg: 'image/svg+xml',
  };
http
  .createServer((q, r) => {
    const u = q.url.split('?')[0],
      f = path.join(W, path.basename(u) || 'index.html');
    if (!fs.existsSync(f)) return r.writeHead(404).end();
    r.writeHead(200, { 'content-type': TYP[f.split('.').pop()] || 'application/octet-stream', 'cache-control': 'no-store' });
    fs.createReadStream(f).pipe(r);
  })
  .listen(PORT, '127.0.0.1', () => console.log('Hra běží na http://localhost:' + PORT));
