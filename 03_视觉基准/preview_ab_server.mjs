import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 4100);

const DIR_A = path.join(__dirname, '方案A');
const DIR_B = path.join(__dirname, '方案B');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.pdf': 'application/pdf',
};

function serveFile(res, fullPath, rootDir) {
  if (!fullPath.startsWith(rootDir) || !fs.existsSync(fullPath) || fs.statSync(fullPath).isDirectory()) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not Found');
    return;
  }
  const ext = path.extname(fullPath).toLowerCase();
  res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
  fs.createReadStream(fullPath).pipe(res);
}

const server = http.createServer((req, res) => {
  const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
  if (urlPath === '/' || urlPath === '/index.html' || urlPath === '/双方案对比预览.html') {
    serveFile(res, path.join(__dirname, '双方案对比预览.html'), __dirname);
    return;
  }
  if (urlPath.startsWith('/a/')) {
    const rel = urlPath.slice(3) || 'admin.html';
    serveFile(res, path.resolve(DIR_A, rel), DIR_A);
    return;
  }
  if (urlPath.startsWith('/b/')) {
    const rel = urlPath.slice(3) || 'admin.html';
    serveFile(res, path.resolve(DIR_B, rel), DIR_B);
    return;
  }
  res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end('Not Found');
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`Taowo BBC A/B Comparison Portal running at http://127.0.0.1:${PORT}/`);
});
