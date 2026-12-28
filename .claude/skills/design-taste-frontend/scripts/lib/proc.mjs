













import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const real = (p) => { try { return fs.realpathSync.native(p); } catch { return path.resolve(p); } };
export const SKILL = real(path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..'));
const under = (f, dir) => { const r = path.relative(dir, f); return !!r && r !== '..' && !r.startsWith('..' + path.sep) && !path.isAbsolute(r); };

function ownScript(script) {
  const f = real(script);
  if (!under(f, SKILL) || !/\.(mjs|cjs|js)$/.test(f)) throw new Error(`proc: not one of the skill's own scripts: ${script}`);
  return f;
}


export function runNode(script, args = [], options = {}) {
  return spawnSync(process.execPath, [ownScript(script), ...args], { windowsHide: true, ...options });
}

export function startNode(script, args = [], options = {}) {
  return spawn(process.execPath, [ownScript(script), ...args], { windowsHide: true, ...options });
}

export function startBrowser(exe, args, options = {}) {
  return spawn(exe, args, { windowsHide: true, ...options });
}


const SNAPSHOT = 'Get-CimInstance Win32_Process -Property ProcessId,ParentProcessId,CreationDate | ForEach-Object { "$($_.ProcessId) $($_.ParentProcessId) $(if ($_.CreationDate) { $_.CreationDate.ToFileTimeUtc() } else { 0 })" }';
export function processTable() {
  if (process.platform !== 'win32') return null;
  const r = spawnSync('powershell', ['-NoProfile', '-NonInteractive', '-Command', SNAPSHOT], { encoding: 'utf8', windowsHide: true, timeout: 15000, maxBuffer: 1 << 24 });
  if (r.error || r.status !== 0 || !r.stdout) return null;
  const table = new Map();
  for (const l of r.stdout.split(/\r?\n/)) {
    const m = /^\s*(\d+)\s+(\d+)\s+(\d+)\s*$/.exec(l);
    if (m) table.set(Number(m[1]), { ppid: Number(m[2]), created: m[3] === '0' ? 0 : Number(BigInt(m[3]) / 10000n - 11644473600000n) });
  }
  return table.size ? table : null;
}





export function treeOf(root, table, born = 0) {
  const me = table.get(root);
  if (!me || !me.created || (born && me.created > born + 2000)) return [];
  const kids = new Map();
  for (const [p, x] of table) { if (p === x.ppid) continue; if (!kids.has(x.ppid)) kids.set(x.ppid, []); kids.get(x.ppid).push(p); }
  const out = [{ pid: root, depth: 0 }], seen = new Set([root]);
  for (let i = 0; i < out.length; i++) {
    const { pid, depth } = out[i], at = table.get(pid).created;
    for (const k of kids.get(pid) || []) {
      const c = table.get(k).created;
      if (seen.has(k) || !c || c < at) continue;
      seen.add(k); out.push({ pid: k, depth: depth + 1 });
    }
  }
  return out.sort((a, b) => b.depth - a.depth);
}






export function killTree(pid, { group = false, born = 0, table: given = null } = {}) {
  if (!pid) return;
  if (process.platform === 'win32') {
    const table = given || processTable();
    const list = table ? treeOf(pid, table, born) : born ? [] : [{ pid, depth: 0 }];
    const t0 = Date.now();
    for (const depth of [...new Set(list.map((x) => x.depth))]) {
      const left = 15000 - (Date.now() - t0);
      if (left < 500) break;
      const pids = list.filter((x) => x.depth === depth).flatMap((x) => ['/PID', String(x.pid)]);
      spawnSync('taskkill', ['/F', ...pids], { stdio: 'ignore', windowsHide: true, timeout: left });
    }
    return;
  }
  try { process.kill(group ? -pid : pid, 'SIGKILL'); } catch { try { process.kill(pid, 'SIGKILL'); } catch { /* gone */ } }
}
let ff = null;
export function hasFfmpeg() {
  if (ff === null) { try { ff = spawnSync('ffmpeg', ['-version'], { stdio: 'ignore', windowsHide: true }).status === 0; } catch { ff = false; } }
  return ff;
}
export function ffmpeg(args, options = {}) {
  return spawnSync('ffmpeg', args, { windowsHide: true, ...options });
}
