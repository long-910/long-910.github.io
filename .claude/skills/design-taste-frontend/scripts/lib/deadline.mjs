











import fs from 'node:fs';

const mins = (ms) => (ms % 60000 === 0 ? `${ms / 60000} min` : ms >= 60000 ? `${(ms / 60000).toFixed(1)} min` : `${Math.round(ms / 1000)} s`);
const say = (line) => { try { fs.writeSync(2, line + '\n'); } catch { /* no stderr */ } };

const piped = () => {
  try { const s = fs.fstatSync(1); return s.isFIFO() || s.isSocket() || (!s.isFile() && !s.isCharacterDevice() && !s.isDirectory()); } catch { return false; }
};
const alive = (pid) => { try { process.kill(pid, 0); return true; } catch (e) { return e.code === 'EPERM'; } };


export function deadlineMs(flag, env, fallback) {
  for (const v of [flag, env]) { const n = Number(v); if (v !== undefined && v !== null && v !== '' && v !== true && Number.isFinite(n) && n > 0) return Math.round(n * 1000); }
  return fallback;
}

export function deadline({ name, page, ms, stop, hint = '', code = 2, orphan = true }) {
  let step = 'starting', ended = false, n = 0;
  const calls = new Map();   // the browser calls waiting for their answer
  const t0 = Date.now();
  const end = (why) => {
    if (ended) return;
    ended = true;
    const call = [...calls.values()].sort((a, b) => a.t - b.t)[0];   // the one waiting longest
    const waiting = call ? ` (the browser had not answered ${call.method}${call.what ? ` on "${call.what}..."` : ''} for ${Math.round((Date.now() - call.t) / 1000)} s)` : '';
    say(`${name}: ${why} at ${step}${waiting}, on ${page}. Its Chrome was stopped and the page was not checked${hint ? `; ${hint}` : ''}`);
    try { stop && stop(); } catch { /* already gone */ }
    process.exit(code);
  };
  const timer = setTimeout(() => end(`timed out after ${mins(ms)}`), ms);
  timer.unref();
  const ppid = process.ppid, watch = orphan && ppid > 1 && piped();
  const beat = watch ? setInterval(() => { if (!alive(ppid)) end(`stopped after ${mins(Date.now() - t0)}: the process that started it (${ppid}) has gone and nobody reads its report`); }, 5000) : null;
  beat?.unref();
  return {
    ms,
    step(s) { step = s; },
    get at() { return step; },

    call(method, what = '') { const k = ++n; calls.set(k, { method, what: String(what || '').replace(/\s+/g, ' ').trim().slice(0, 60), t: Date.now() }); return k; },
    answered(k) { calls.delete(k); },
    clear() { ended = true; clearTimeout(timer); if (beat) clearInterval(beat); },
  };
}
