














import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const WIN = process.platform === 'win32';
const realOf = (p) => { try { return fs.realpathSync.native(p); } catch { return null; } };
const inside = (p, dir) => { const r = path.relative(dir, p); return r === '' || (r !== '..' && !r.startsWith('..' + path.sep) && !path.isAbsolute(r)); };
export const KIT = realOf(path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'assets'));

export const MIME = {
  '.html': 'text/html; charset=utf-8', '.htm': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.json': 'application/json',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp',
  '.avif': 'image/avif', '.gif': 'image/gif', '.ico': 'image/x-icon', '.woff': 'font/woff', '.woff2': 'font/woff2',
  '.ttf': 'font/ttf', '.otf': 'font/otf', '.mp4': 'video/mp4', '.webm': 'video/webm', '.glb': 'model/gltf-binary',
  '.mp3': 'audio/mpeg', '.m4a': 'audio/mp4', '.ogg': 'audio/ogg', '.wav': 'audio/wav', '.flac': 'audio/flac',
  '.txt': 'text/plain; charset=utf-8', '.md': 'text/plain; charset=utf-8', '.glsl': 'text/plain; charset=utf-8',
  '.frag': 'text/plain; charset=utf-8', '.vert': 'text/plain; charset=utf-8',
};
const GZ = new Set(['.html', '.htm', '.js', '.mjs', '.css', '.json', '.svg', '.txt']);





export function pageRoot(file, rootArg) {
  if (rootArg) return path.resolve(rootArg);
  const page = path.resolve(file);
  let text = '';
  try { text = fs.readFileSync(page, 'utf8'); } catch { /* none: its folder */ }
  const ups = Math.max(0, ...[...text.matchAll(/(?:(?:src|href)\s*=\s*|\bfrom\s*|\bimport\s*\(?\s*|url\(\s*)["']?((?:\.\.\/)+)/g)].map((m) => m[1].length / 3));
  const cwd = process.cwd();
  let cap = null;
  if (inside(page, cwd) && page !== cwd) cap = cwd;
  else for (let d = path.dirname(page); ; d = path.dirname(d)) {
    if (['.taste-skill', '.git', 'package.json'].some((n) => fs.existsSync(path.join(d, n)))) { cap = d; break; }
    if (path.dirname(d) === d) break;
  }
  let root = path.dirname(page);
  for (let i = 0; i < ups; i++) {
    if (cap ? !inside(path.dirname(root), cap) || root === cap : i >= 3) break;
    root = path.dirname(root);
  }


  const rc = cap && realOf(cap);
  while (rc && root !== path.dirname(page)) {
    const rr = realOf(root);
    if (!rr || inside(rr, rc)) break;
    root = path.join(root, path.relative(root, page).split(path.sep)[0]);
  }
  return root;
}


export function servedFolder(root, { page = null, extraRoots = [] } = {}) {
  const lex = path.resolve(root), real = realOf(lex);
  if (!real) throw new Error(`serve: no such folder: ${lex}`);
  const roots = [real, ...[KIT, ...extraRoots].map((d) => d && realOf(d)).filter(Boolean)];
  const dots = new Set(['.well-known']);
  if (page) for (const s of path.relative(lex, path.resolve(page)).split(path.sep)) if (s.startsWith('.') && s !== '..' && s !== '.') dots.add(s);


  const pageDirs = page ? path.relative(lex, path.dirname(path.resolve(page))).split(path.sep).filter(Boolean) : [];
  return { lex, real, roots, dots, pageDirs };
}
const sameName = (a, b) => (WIN ? String(a).toLowerCase() === String(b).toLowerCase() : a === b);


export function locate(folder, urlPath) {
  let p;
  try { p = decodeURIComponent(String(urlPath).split(/[?#]/)[0]); } catch { return { status: 400 }; }
  if (p.includes('\0') || (WIN && /[\\:]/.test(p))) return { status: 400 };
  const segs = p.split('/').filter((s) => s && s !== '.');
  if (segs.some((s) => s.startsWith('.') && s !== '..' && !folder.dots.has(s))) return { status: 404 };
  const lexical = path.resolve(folder.lex, ...segs);
  if (!inside(lexical, folder.lex)) return { status: 403 };
  const rs = path.relative(folder.lex, lexical).split(path.sep);
  if (rs.some((s, i) => s.startsWith('.') && s !== '.well-known' && !rs.slice(0, i + 1).every((x, j) => sameName(x, (folder.pageDirs || [])[j])))) return { status: 404 };
  let real = realOf(lexical);
  if (!real) return { status: 404 };
  if (!folder.roots.some((r) => inside(real, r))) return { status: 403 };
  let st; try { st = fs.statSync(real); } catch { return { status: 404 }; }
  if (st.isDirectory()) {
    real = realOf(path.join(real, 'index.html'));
    if (!real) return { status: 404 };
    if (!folder.roots.some((r) => inside(real, r))) return { status: 403 };
  }
  return { file: real };
}

export function fileFor(root, urlPath, options) {
  try { const r = locate(servedFolder(root, options), urlPath); return r.file || null; } catch { return null; }
}

const LOCAL_HOST = /^(127\.0\.0\.1|localhost|\[::1\])(:\d+)?$/i;
function openChecked(file) {
  const flags = fs.constants.O_RDONLY | (fs.constants.O_NOFOLLOW || 0) | (fs.constants.O_NONBLOCK || 0);
  const fd = fs.openSync(file, flags);
  try {
    const open = fs.fstatSync(fd, { bigint: true }), named = fs.lstatSync(file, { bigint: true });
    if (!open.isFile() || named.isSymbolicLink() || open.ino !== named.ino || open.dev !== named.dev) throw new Error('changed');
    return { fd, size: Number(open.size), mtime: Number(open.mtimeMs) };
  } catch (e) { fs.closeSync(fd); throw e; }
}



function mediaRange(header, size) {
  const match = /^bytes=(\d*)-(\d*)$/i.exec(header);
  if (!match || (!match[1] && !match[2])) return;
  const start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]));
  const last = match[1] && match[2] ? Number(match[2]) : Infinity;
  if (last < start) return;
  if (start >= size) return null;
  return { start, end: Math.min(last, size - 1) };
}



export function staticHandler(root, options = {}) {
  const folder = servedFolder(root, options);
  const cache = new Map();
  return (req, res) => {
    const end = (code, text) => { if (!res.headersSent) res.writeHead(code, { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' }); res.end(text || ''); };
    if (req.method !== 'GET' && req.method !== 'HEAD') { res.setHeader('allow', 'GET, HEAD'); return end(405, 'method not allowed'); }
    if (!LOCAL_HOST.test(String(req.headers.host || ''))) return end(403, 'forbidden');
    let pathname;
    try { pathname = new URL(req.url, 'http://127.0.0.1').pathname; } catch { return end(400, 'bad request'); }
    const hit = locate(folder, pathname);
    if (!hit.file) return end(hit.status, hit.status === 404 ? 'not found' : hit.status === 403 ? 'forbidden' : 'bad request');
    let o;
    try { o = openChecked(hit.file); } catch { return end(404, 'not found'); }
    const ext = path.extname(hit.file).toLowerCase();
    const head = { 'content-type': MIME[ext] || 'application/octet-stream', 'cache-control': 'no-store' };
    if (options.gzip && GZ.has(ext) && /gzip/.test(String(req.headers['accept-encoding'] || ''))) {
      let body;
      try {
        const key = `${hit.file}\0${o.mtime}\0${o.size}`;
        if (!cache.has(key)) cache.set(key, zlib.gzipSync(fs.readFileSync(o.fd), { level: 6 }));
        body = cache.get(key);
      } finally { fs.closeSync(o.fd); }
      res.writeHead(200, { ...head, 'content-encoding': 'gzip', 'content-length': body.length });
      return res.end(req.method === 'HEAD' ? undefined : body);
    }
    let range;
    if (/^(audio|video)\//.test(head['content-type'])) {
      head['accept-ranges'] = 'bytes';

      if (req.method === 'GET' && req.headers.range && req.headers['if-range'] === undefined)
        range = mediaRange(req.headers.range, o.size);
      if (range === null) {
        fs.closeSync(o.fd);
        res.writeHead(416, { ...head, 'content-range': 'bytes */' + o.size, 'content-length': 0 });
        return res.end();
      }
    }
    if (range) head['content-range'] = `bytes ${range.start}-${range.end}/${o.size}`;
    res.writeHead(range ? 206 : 200, { ...head, 'content-length': range ? range.end - range.start + 1 : o.size });
    if (req.method === 'HEAD') { fs.closeSync(o.fd); return res.end(); }
    const stream = fs.createReadStream(hit.file, { fd: o.fd, autoClose: true, ...range });
    stream.on('error', () => res.destroy());
    res.on('close', () => stream.destroy());
    stream.pipe(res);
  };
}


export function listenLocal(server, from, to = from) {
  if (from === 0) return new Promise((resolve, reject) => { server.once('error', reject); server.listen(0, '127.0.0.1', () => resolve(server.address().port)); });
  return new Promise((resolve, reject) => {
    let p = from;
    const next = () => {
      if (p === 3000) p++;
      if (p > to) return reject(new Error(`no free port in ${from}-${to}`));
      const onErr = () => { server.off('listening', onOk); p++; next(); };
      const onOk = () => { server.off('error', onErr); resolve(p); };
      server.once('error', onErr); server.once('listening', onOk);
      server.listen(p, '127.0.0.1');
    };
    next();
  });
}


export async function serveFolder(root, { from, to, ...options } = {}) {
  const server = http.createServer(staticHandler(root, options));
  const port = await listenLocal(server, from, to ?? from);
  const lex = path.resolve(root);
  const url = (file) => `http://127.0.0.1:${port}/${path.relative(lex, path.resolve(file)).split(path.sep).map(encodeURIComponent).join('/')}`;


  const close = () => new Promise(resolve => {
    server.close(() => resolve());
    server.closeAllConnections();
  });
  return { server, port, url, close };
}

export const createStaticServer = (root, options) => http.createServer(staticHandler(root, options));
