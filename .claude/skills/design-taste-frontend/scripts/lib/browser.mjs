





















import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { startBrowser, killTree } from './proc.mjs';
import { ensureDir } from './files.mjs';


export function findBrowser() {
  const env = [process.env.CHROME_PATH, process.env.CHROME].find((p) => p && fs.existsSync(p));
  if (env) return env;
  const pf = process.env.PROGRAMFILES || 'C:\\Program Files', pf86 = process.env['PROGRAMFILES(X86)'] || 'C:\\Program Files (x86)';
  const local = process.env.LOCALAPPDATA || '', home = process.env.HOME || process.env.USERPROFILE || '';
  const list = [
    path.join(pf, 'Google/Chrome/Application/chrome.exe'), path.join(pf86, 'Google/Chrome/Application/chrome.exe'),
    local && path.join(local, 'Google/Chrome/Application/chrome.exe'),
    path.join(pf86, 'Microsoft/Edge/Application/msedge.exe'), path.join(pf, 'Microsoft/Edge/Application/msedge.exe'),
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Chromium.app/Contents/MacOS/Chromium',
    home && path.join(home, 'Applications/Google Chrome.app/Contents/MacOS/Google Chrome'),
    '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/snap/bin/chromium',
  ];
  return list.find((p) => p && fs.existsSync(p)) || null;
}



export const HEADLESS = ['--headless=new', '--no-first-run', '--no-default-browser-check'];
export const CPU_GL = ['--disable-gpu', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'];



export const CALL_MS = 180000;

let runs = 0;
const secs = (ms) => (ms >= 60000 && ms % 60000 === 0 ? `${ms / 60000} min` : `${Math.round(ms / 1000)} s`);
function removeDir(dir) {
  for (let i = 0; i < 40; i++) {
    try { fs.rmSync(dir, { recursive: true, force: true }); } catch { /* still held */ }
    if (!fs.existsSync(dir)) return true;
    Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 250);
  }
  return false;
}








export function startChrome(options = {}) {
  const exe = options.exe || findBrowser();
  if (!exe) throw new Error('no Chrome, Edge or Chromium found (set CHROME_PATH)');
  const extra = (options.args || []).map(String);
  if (extra.some((a) => /^--(remote-debugging-(port|address)|user-data-dir|remote-allow-origins)\b/.test(a))) throw new Error('browser: a debugging port or another profile is not allowed');
  const base = path.resolve(options.base || (process.env.TASTE_SKILL_TMP ? path.join(process.env.TASTE_SKILL_TMP, 'chrome') : os.tmpdir()));
  ensureDir(base);
  const profile = path.join(base, options.runName || `run-${process.pid}-${++runs}-${Date.now().toString(36)}`);
  if (fs.existsSync(profile)) removeDir(profile);
  ensureDir(profile);
  const flags = [...HEADLESS, ...extra, `--user-data-dir=${profile}`, '--remote-debugging-pipe', 'about:blank'];
  const child = startBrowser(exe, flags, { stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'] });
  const born = Date.now();   // its tree is checked against this when it is stopped (lib/proc.mjs killTree)
  const toChrome = child.stdio[3], fromChrome = child.stdio[4];
  const pending = new Map(), listeners = new Set();
  let id = 0, buf = '', closed = false, closedWhy = '', removed = false, exitCode = null;

  const fail = (why) => {
    if (closed) return;
    closed = true; closedWhy = why;
    for (const p of pending.values()) { clearTimeout(p.t); p.resolve({ id: p.id, error: { message: `${p.method}: ${why}`, closed: true } }); }
    pending.clear();
  };


  const gone = new Map();
  const lose = (sid, why) => {
    if (gone.has(sid)) return;
    gone.set(sid, why);
    for (const p of [...pending.values()]) if (p.sid === sid) { pending.delete(p.id); clearTimeout(p.t); p.resolve({ id: p.id, error: { message: `${p.method}: ${why}`, closed: true } }); }
  };
  fromChrome.setEncoding('utf8');
  fromChrome.on('data', (chunk) => {
    const parts = (buf + chunk).split('\0');
    buf = parts.pop();
    for (const raw of parts) {
      if (!raw) continue;
      let m; try { m = JSON.parse(raw); } catch { continue; }
      if (m.id && pending.has(m.id)) { const p = pending.get(m.id); pending.delete(m.id); clearTimeout(p.t); p.resolve(m); continue; }
      if (m.method === 'Inspector.targetCrashed' && m.sessionId) lose(m.sessionId, 'the tab crashed (its renderer died)');
      else if (m.method === 'Target.detachedFromTarget' && m.params && m.params.sessionId) lose(m.params.sessionId, 'the tab was closed');
      if (m.method) for (const fn of [...listeners]) { try { fn(m); } catch { /* a listener's own fault */ } }
    }
  });
  fromChrome.on('error', () => fail('the browser pipe failed'));
  fromChrome.on('end', () => fail('the browser closed its pipe'));
  toChrome.on('error', () => fail('the browser pipe failed'));
  child.on('error', (e) => fail('the browser did not start: ' + e.message));
  const exited = new Promise((r) => child.once('exit', (c) => { exitCode = c ?? -1; fail('the browser exited'); r(); }));



  const send = (method, params = {}, sessionId, ms = CALL_MS) => new Promise((resolve) => {
    if (closed) return resolve({ id: 0, error: { message: `${method}: ${closedWhy || 'the browser is closed'}`, closed: true } });
    if (sessionId && gone.has(sessionId)) return resolve({ id: 0, error: { message: `${method}: ${gone.get(sessionId)}`, closed: true } });
    const i = ++id, lim = ms > 0 ? ms : CALL_MS;
    const t = setTimeout(() => { pending.delete(i); resolve({ id: i, error: { message: `CDP timeout: ${method} had no answer in ${secs(lim)}`, timeout: true } }); }, lim);
    pending.set(i, { id: i, method, sid: sessionId, resolve, t });
    try { toChrome.write(JSON.stringify(sessionId ? { id: i, method, params, sessionId } : { id: i, method, params }) + '\0'); }
    catch (e) { pending.delete(i); clearTimeout(t); resolve({ id: i, error: { message: `${method}: ${e.message}`, closed: true } }); }
  });

  const named = (method, err) => (err.timeout || err.closed ? err.message : `${method}: ${err.message}`);
  const call = async (method, params = {}, sessionId, ms = 30000) => {
    const m = await send(method, params, sessionId, ms);
    if (m.error) { const e = new Error(named(method, m.error)); e.cdp = m.error; throw e; }
    return m.result;
  };
  const on = (fn) => { listeners.add(fn); return () => listeners.delete(fn); };
  const cleanup = () => { if (!removed) removed = removeDir(profile); };

  const kill = (quick = false) => {
    if (exitCode === null && child.pid) killTree(child.pid, { born });
    fail('the browser was stopped');
    if (!quick) cleanup();
    else { try { fs.rmSync(profile, { recursive: true, force: true }); removed = true; } catch { /* still held: left in the profile folder's base */ } }
  };
  const onExit = () => kill();
  process.once('exit', onExit);


  const waitForExit = async (ms) => {
    if (exitCode !== null) return;
    let timer;
    try { await Promise.race([exited, new Promise(resolve => { timer = setTimeout(resolve, ms); })]); }
    finally { clearTimeout(timer); }
  };

  const close = async () => {
    if (!closed) await send('Browser.close', {}, undefined, 3000);
    await waitForExit(5000);
    if (exitCode === null && child.pid) killTree(child.pid, { born });
    await waitForExit(3000);
    fail('the browser is closed');
    try { toChrome.destroy(); fromChrome.destroy(); } catch { /* gone */ }
    cleanup();
    process.off('exit', onExit);
  };
  const startMs = options.startMs || 60000;
  const ready = (async () => {
    const m = await send('Browser.getVersion', {}, undefined, startMs);
    if (m.error) { kill(); throw new Error(m.error.timeout ? `Chrome did not start within ${Math.round(startMs / 1000)}s` : `Chrome did not start (${m.error.message})`); }
    return m.result;
  })();
  ready.catch(() => { /* the caller awaits it */ });
  return { pid: child.pid, child, profile, exe, ready, send, call, named, on, close, kill, get closed() { return closed; }, get pending() { return pending.size; } };
}


export async function openTab(browser, browserContextId) {
  const { targetId } = await browser.call('Target.createTarget', { url: 'about:blank', browserContextId });
  const { sessionId } = await browser.call('Target.attachToTarget', { targetId, flatten: true });
  const call = (method, params = {}) => browser.call(method, params, sessionId);
  const evaluate = async (fn, arg, contextId) => {
    const { result, exceptionDetails } = await call('Runtime.evaluate', {
      expression: '(' + fn.toString() + ')(' + (JSON.stringify(arg) ?? '') + ')',
      awaitPromise: true, returnByValue: true, contextId
    });
    if (exceptionDetails) throw Error('Measurement failed in ' + fn.name + ' (' + exceptionDetails.text + ').');
    return result.value;
  };
  const close = () => browser.call('Target.closeTarget', { targetId });
  return { call, evaluate, close, sessionId };
}
