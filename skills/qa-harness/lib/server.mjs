// Tiny static file server for QA runs. No dependencies.
// Serves a folder on 127.0.0.1 with correct MIME types, index.html for folders,
// a trailing-slash redirect for folders, and single Range requests (video scrubbing
// and media preload need 206 answers; without them Chrome logs aborted requests).
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const MIME = {
  '.html': 'text/html; charset=utf-8', '.htm': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.json': 'application/json',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp',
  '.avif': 'image/avif', '.gif': 'image/gif', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.woff': 'font/woff',
  '.ttf': 'font/ttf', '.otf': 'font/otf', '.mp4': 'video/mp4', '.webm': 'video/webm', '.mp3': 'audio/mpeg',
  '.ogg': 'audio/ogg', '.wav': 'audio/wav', '.glb': 'model/gltf-binary', '.gltf': 'model/gltf+json',
  '.bin': 'application/octet-stream', '.hdr': 'application/octet-stream', '.exr': 'application/octet-stream',
  '.ktx2': 'image/ktx2', '.wasm': 'application/wasm', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml',
  '.webmanifest': 'application/manifest+json', '.pdf': 'application/pdf', '.vtt': 'text/vtt',
};

// Containment by path.relative, never by string prefix: '/srv/site-evil' starts
// with '/srv/site' as a string, so a prefix check serves the sibling folder.
// realpath is checked too, so a symlink inside the root cannot point out of it.
export const inside = (base, file) => {
  const rel = path.relative(base, file);
  return rel === '' || (!rel.startsWith('..' + path.sep) && rel !== '..' && !path.isAbsolute(rel));
};
const realInside = (base, file) => {
  try { return inside(fs.realpathSync(base), fs.realpathSync(file)); } catch { return false; }
};

export function serveDir(root, { port = 0, host = '127.0.0.1', fallbackRoot = null } = {}) {
  root = path.resolve(root);
  fallbackRoot = fallbackRoot ? path.resolve(fallbackRoot) : null;
  const server = http.createServer((req, res) => {
    let rel;
    try { rel = decodeURIComponent(new URL(req.url, 'http://x').pathname); } catch { res.writeHead(400).end(); return; }
    let file = path.join(root, rel);
    if (!inside(root, file)) { res.writeHead(403).end(); return; }
    let st = null;
    try { st = fs.statSync(file); } catch {}
    if (st && st.isDirectory()) {
      if (!rel.endsWith('/')) { res.writeHead(301, { Location: rel + '/' + (new URL(req.url, 'http://x').search) }).end(); return; }
      file = path.join(file, 'index.html');
      try { st = fs.statSync(file); } catch { st = null; }
    }
    // A page inside a repo may point above its own folder (an example using the repo's vendored three.js at
    // vendor/three). Served alone, that request arrives here as a path relative to the site root; try the
    // fallback root before answering 404, so the browser sees the same file it sees in the repo tree.
    if ((!st || !st.isFile()) && fallbackRoot) {
      const alt = path.join(fallbackRoot, rel);
      if (inside(fallbackRoot, alt)) {
        let ast = null;
        try { ast = fs.statSync(alt); } catch {}
        if (ast && ast.isFile()) { file = alt; st = ast; }
      }
    }
    if (st && st.isFile() && !realInside(root, file) && !(fallbackRoot && realInside(fallbackRoot, file))) {
      res.writeHead(403).end(); return;
    }
    if (!st || !st.isFile()) {
      const nf = path.join(root, '404.html');
      res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
      if (fs.existsSync(nf)) fs.createReadStream(nf).pipe(res); else res.end('Not found');
      return;
    }
    const type = MIME[path.extname(file).toLowerCase()] || 'application/octet-stream';
    const headers = { 'Content-Type': type, 'Accept-Ranges': 'bytes', 'Cache-Control': 'no-cache', 'X-Content-Type-Options': 'nosniff' };
    const range = req.headers.range && /^bytes=(\d*)-(\d*)$/.exec(req.headers.range);
    if (range) {
      let start = range[1] === '' ? st.size - Number(range[2]) : Number(range[1]);
      let end = range[1] === '' || range[2] === '' ? st.size - 1 : Math.min(Number(range[2]), st.size - 1);
      if (isNaN(start) || start < 0 || start > end) { res.writeHead(416, { 'Content-Range': `bytes */${st.size}` }).end(); return; }
      res.writeHead(206, { ...headers, 'Content-Range': `bytes ${start}-${end}/${st.size}`, 'Content-Length': end - start + 1 });
      if (req.method === 'HEAD') { res.end(); return; }
      fs.createReadStream(file, { start, end }).pipe(res);
      return;
    }
    res.writeHead(200, { ...headers, 'Content-Length': st.size });
    if (req.method === 'HEAD') { res.end(); return; }
    fs.createReadStream(file).pipe(res);
  });
  return new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(port, host, () => {
      // address() is null before the socket is bound and a string for a pipe, so the port is read from the object case and
      // falls back to the port that was asked for. Type check only: the callback cannot run before the bind.
      const addr = server.address(); const p = addr && typeof addr === 'object' ? addr.port : port;
      resolve({ url: `http://${host}:${p}/`, close: () => new Promise(r => { server.closeAllConnections?.(); server.close(() => r()); }) });
    });
  });
}
