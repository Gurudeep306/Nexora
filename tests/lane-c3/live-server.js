'use strict';
// Lane C3's own test helper (docs/redesign/LANES.md §6.5: tests/helpers/ is C2's shared machinery).
// A server for Live tests: started on a free port with its own database,
// plus small helpers for HTTP calls, members and "/live" sockets.
const { freePort } = require('../helpers/free-port');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { io } = require('../../client/node_modules/socket.io-client');

const ROOT = path.join(__dirname, '..', '..');

/** Starts the server; `t.after` stops it and closes every socket. */
async function startLiveServer(t, prefix) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), `nexora-${prefix}-`));
  const port = await freePort();
  const base = `http://127.0.0.1:${port}`;
  let log = '';
  const proc = spawn(process.execPath, ['src/server.js'], {
    cwd: ROOT,
    env: { ...process.env, PORT: String(port), NODE_ENV: 'test', DB_PATH: path.join(tmp, 'test.db'), TURSO_DATABASE_URL: '', TURSO_AUTH_TOKEN: '', DISABLE_PUPPETEER: '1', DISABLE_SCRAPER: '1', LIVEKIT_URL: '', LIVEKIT_API_KEY: '', LIVEKIT_API_SECRET: '' },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  proc.stdout.on('data', (d) => (log += d));
  proc.stderr.on('data', (d) => (log += d));
  const sockets = [];
  t.after(async () => {
    for (const s of sockets) s.disconnect();
    const done = new Promise((r) => proc.once('exit', r));
    proc.kill('SIGKILL');
    await done;
  });
  for (let i = 0; ; i++) {
    try {
      if ((await fetch(`${base}/api/health`)).ok) break;
    } catch {}
    if (proc.exitCode !== null || i > 160) throw new Error(`server not ready: ${log}`);
    await new Promise((r) => setTimeout(r, 250));
  }
  const stamp = Date.now().toString(36);
  const call = async (method, p, cookie, body) => {
    const r = await fetch(`${base}${p}`, { method, headers: { 'Content-Type': 'application/json', ...(cookie ? { Cookie: cookie } : {}) }, body: body ? JSON.stringify(body) : undefined });
    return { status: r.status, body: await r.json().catch(() => ({})) };
  };
  const signup = async (name) => {
    const r = await fetch(`${base}/api/user/register`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: `${name}${stamp}`, password: 'secret123' }) });
    assert.equal(r.status, 200, `sign up ${name}`);
    return r.headers.get('set-cookie').split(';')[0];
  };
  const connect = ({ cookie, device } = {}) =>
    new Promise((resolve, reject) => {
      const s = io(`${base}/live`, { transports: ['websocket'], extraHeaders: cookie ? { Cookie: cookie } : {}, auth: device ? { device } : {}, forceNew: true, reconnection: false });
      sockets.push(s);
      s.once('connect', () => resolve(s));
      s.once('connect_error', (e) => reject(e));
    });
  return { base, stamp, call, signup, connect };
}

const emit = (s, ev, payload) => new Promise((r) => s.emit(ev, payload, r));
/** The next `ev` on `s` that passes `when`. */
const next = (s, ev, when = () => true, ms = 3000) =>
  new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      s.off(ev, on);
      reject(new Error(`no "${ev}" within ${ms} ms`));
    }, ms);
    const on = (d) => {
      if (!when(d)) return;
      clearTimeout(timer);
      s.off(ev, on);
      resolve(d);
    };
    s.on(ev, on);
  });
/** Collects every `ev` on `s` for `ms`. */
const collect = (s, ev, ms) =>
  new Promise((resolve) => {
    const got = [];
    const on = (d) => got.push(d);
    s.on(ev, on);
    setTimeout(() => {
      s.off(ev, on);
      resolve(got);
    }, ms);
  });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

module.exports = { startLiveServer, emit, next, collect, sleep };
