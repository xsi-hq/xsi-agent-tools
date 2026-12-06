// Minimal static server close to GitHub Pages behaviour: directory index, gzip, text/html; charset=utf-8.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
const root = path.resolve(process.argv[2] || '.');
const port = Number(process.argv[3] || 8765);
const types = {'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.ico':'image/x-icon','.woff2':'font/woff2','.txt':'text/plain; charset=utf-8','.xml':'application/xml','.md':'text/markdown; charset=utf-8','.webmanifest':'application/manifest+json'};
http.createServer((req, res) => {
  let u = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  let f = path.join(root, u);
  if (!f.startsWith(root)) { res.writeHead(403); return res.end(); }
  if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
  let status = 200;
  if (!fs.existsSync(f)) { status = 404; f = path.join(root, '404.html'); }
  const ext = path.extname(f);
  let body = fs.readFileSync(f);
  const h = {'content-type': types[ext] || 'application/octet-stream', 'cache-control': 'max-age=600', 'x-content-type-options': 'nosniff'};
  if (/text|json|svg|xml|javascript|markdown|manifest/.test(h['content-type']) && /gzip/.test(req.headers['accept-encoding'] || '')) { body = zlib.gzipSync(body, {level: 9}); h['content-encoding'] = 'gzip'; }
  h['content-length'] = body.length;
  res.writeHead(status, h); res.end(req.method === 'HEAD' ? undefined : body);
}).listen(port, '127.0.0.1', () => console.log(`serving ${root} on http://127.0.0.1:${port}`));
