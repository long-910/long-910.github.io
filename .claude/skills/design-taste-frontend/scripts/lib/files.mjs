













import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';




if (process.env.TASTE_SKILL_TMP) { try { fs.mkdirSync(path.resolve(process.env.TASTE_SKILL_TMP), { recursive: true }); } catch { /* a write there says why */ } }

const WIN = process.platform === 'win32';
const same = (a, b) => (WIN ? a.toLowerCase() === b.toLowerCase() : a === b);
const realOf = (p) => { try { return fs.realpathSync.native(p); } catch { return null; } };
const rel = (from, to) => path.relative(from, to);
const isInside = (p, dir) => { const r = rel(dir, p); return r === '' || (r !== '..' && !r.startsWith('..' + path.sep) && !path.isAbsolute(r)); };
const wait = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);

export class LinkError extends Error {
  constructor(p, what) { super(`refusing to write through ${what}: ${p}`); this.code = 'ELINK'; this.path = p; }
}

const trusted = [];

export function trustRoot(dir) { if (dir) trusted.push(path.resolve(dir)); }
function anchors(extra = []) {
  const list = [process.cwd(), os.tmpdir(), process.env.TASTE_SKILL_TMP, ...trusted, ...extra].filter((x) => typeof x === 'string' && x);
  return [...new Set(list.map((x) => path.resolve(x)))];
}

function anchorOf(abs, extra) {
  const held = anchors(extra).filter((a) => isInside(abs, a)).sort((a, b) => b.length - a.length);
  if (held.length) return held[0];
  let d = path.dirname(abs);
  while (!lstatOrNull(d)) { const up = path.dirname(d); if (up === d) break; d = up; }
  return d;
}
function lstatOrNull(p) { try { return fs.lstatSync(p); } catch (e) { if (e.code === 'ENOENT' || e.code === 'ENOTDIR') return null; throw e; } }


export function ensureDir(dir, { roots = [] } = {}) {
  const abs = path.resolve(dir);
  const anchor = anchorOf(path.join(abs, 'x'), roots);
  const steps = rel(anchor, abs).split(path.sep).filter(Boolean);
  let at = anchor;
  for (const name of steps) {
    at = path.join(at, name);
    let st = lstatOrNull(at);
    if (!st) {
      try { fs.mkdirSync(at); } catch (e) { if (e.code !== 'EEXIST') throw e; }
      st = lstatOrNull(at);
    }
    if (!st) throw new Error(`could not make the folder ${at}`);
    if (st.isSymbolicLink()) throw new LinkError(at, 'a link');
    if (!st.isDirectory()) throw new Error(`not a folder: ${at}`);
  }

  const ra = realOf(anchor), rd = realOf(abs);
  if (ra && rd && !same(rel(ra, rd), rel(anchor, abs))) throw new LinkError(abs, 'a linked folder');
  return abs;
}

function checkTarget(abs) {
  const st = lstatOrNull(abs);
  if (!st) return;
  if (st.isSymbolicLink()) throw new LinkError(abs, 'a link');
  if (!st.isFile()) throw new Error(`not a file: ${abs}`);
}
const tmpName = (abs) => path.join(path.dirname(abs), `.${path.basename(abs)}.${process.pid}.${Math.random().toString(36).slice(2, 10)}.tmp`);
function renameOver(from, to) {
  for (let i = 0; ; i++) {
    try { fs.renameSync(from, to); return; } catch (e) {

      if (i < 20 && /^(EPERM|EBUSY|EACCES)$/.test(e.code || '')) { wait(50); continue; }
      try { fs.rmSync(from, { force: true }); } catch { /* left */ }
      throw e;
    }
  }
}


export function writeFile(file, data, options = {}) {
  const abs = path.resolve(String(file));
  ensureDir(path.dirname(abs), options);
  checkTarget(abs);
  const tmp = tmpName(abs);
  fs.writeFileSync(tmp, data, { flag: 'wx', ...(options.encoding ? { encoding: options.encoding } : {}), ...(options.mode ? { mode: options.mode } : {}) });
  renameOver(tmp, abs);
  return abs;
}
export const writeJson = (file, value, indent = 1, options = {}) => writeFile(file, JSON.stringify(value, null, indent) + '\n', options);

export function writeNew(file, data, options = {}) {
  const abs = path.resolve(String(file));
  ensureDir(path.dirname(abs), options);
  fs.writeFileSync(abs, data, { flag: 'wx' });
  return abs;
}

export const copyFile = (from, to, options = {}) => writeFile(to, fs.readFileSync(from), options);

export function moveFile(from, to, options = {}) {
  const a = path.resolve(from), b = path.resolve(to);
  ensureDir(path.dirname(a), options); ensureDir(path.dirname(b), options);
  const st = lstatOrNull(a);
  if (st && st.isSymbolicLink()) throw new LinkError(a, 'a link');
  checkTarget(b);
  renameOver(a, b);
  return b;
}

export function lockDir(dir, options = {}) {
  const abs = path.resolve(dir);
  ensureDir(path.dirname(abs), options);
  fs.mkdirSync(abs);
  return abs;
}

export function keepTimes(file, atime, mtime) {
  const st = lstatOrNull(file);
  if (st && !st.isSymbolicLink()) fs.utimesSync(file, atime, mtime);
}


export function makeTempDir(prefix) {
  const base = ensureDir(process.env.TASTE_SKILL_TMP || os.tmpdir());
  return fs.mkdtempSync(path.join(base, String(prefix).replace(/[^\w.-]/g, '')));
}
