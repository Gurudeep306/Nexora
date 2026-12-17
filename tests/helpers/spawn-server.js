// A test server of its own: a temp database, a free port, sign-up and JSON calls.
// startServer() returns { base, call, signup, sql, stop }.
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const assert = require('node:assert/strict');
const { freePort } = require('./free-port');

async function startServer(prefix = 'nexora-') {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), prefix));
  const DB = path.join(tmp, 'test.db');
  const port = await freePort();
  const base = `http://127.0.0.1:${port}`;
  let log = '';
  const proc = spawn(process.execPath, ['src/server.js'], {
    cwd: path.join(__dirname, '..', '..'),
    env: { ...process.env, PORT: String(port), NODE_ENV: 'test', DB_PATH: DB, TURSO_DATABASE_URL: '', TURSO_AUTH_TOKEN: '', DISABLE_PUPPETEER: '1', DISABLE_SCRAPER: '1', PUBLIC_URL: 'https://example.test' },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  proc.stdout.on('data', (d) => { log += d; });
  proc.stderr.on('data', (d) => { log += d; });
  for (let i = 0; ; i++) {
    try { if ((await fetch(`${base}/api/health`)).ok) break; } catch {}
    if (proc.exitCode !== null) throw new Error(`server exited early (${proc.exitCode}): ${log}`);
    if (i > 160) throw new Error(`server not ready within 40s: ${log}`);
    await new Promise((r) => setTimeout(r, 250));
  }
  const call = async (method, p, cookie, body) => {
    const r = await fetch(`${base}${p}`, {
      method,
      headers: { 'Content-Type': 'application/json', ...(cookie ? { Cookie: cookie } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
    return { status: r.status, body: await r.json().catch(() => ({})) };
  };
  const signup = async (username) => {
    const r = await fetch(`${base}/api/user/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, email: `${username}@t.io`, password: 'quiet meadow 9753' }),
    });
    assert.equal(r.status, 200, await r.clone().text());
    return (r.headers.get('set-cookie') || '').split(';')[0];
  };
  const sql = (stmt, ...args) => {
    const { DatabaseSync } = require('node:sqlite');
    const db = new DatabaseSync(DB, { timeout: 10000 });
    try { return db.prepare(stmt).all(...args); } finally { db.close(); }
  };
  const stop = async () => {
    const done = new Promise((r) => proc.once('exit', r));
    proc.kill('SIGKILL');
    await done;
    fs.rmSync(tmp, { recursive: true, force: true });
  };
  return { base, call, signup, sql, stop, log: () => log };
}

module.exports = { startServer };
