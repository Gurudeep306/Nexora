// Lane C3's own test helper (docs/redesign/LANES.md §6.5: tests/helpers/ is C2's shared machinery).
// A server on its own database for the GATE community-number tests, plus a
// way to write answers straight into that database (as if many members had
// answered), so floors like "20 members" can be reached without 20 sign-ups.
const { freePort } = require('../helpers/free-port');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

async function startGateServer(prefix) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), `nexora-${prefix}-`));
  const db = path.join(tmp, 'test.db');
  const port = await freePort();
  const base = `http://127.0.0.1:${port}`;
  let log = '';
  const proc = spawn(process.execPath, ['src/server.js'], {
    cwd: path.join(__dirname, '..', '..'),
    env: { ...process.env, PORT: String(port), NODE_ENV: 'test', DB_PATH: db, DISABLE_PUPPETEER: '1', DISABLE_SCRAPER: '1' },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  proc.stdout.on('data', (d) => { log += d; });
  proc.stderr.on('data', (d) => { log += d; });
  let ready = false;
  for (let i = 0; i < 160 && !ready; i++) {
    try { ready = (await fetch(`${base}/api/health`)).ok; } catch {}
    if (proc.exitCode !== null) throw new Error(`server exited early: ${log}`);
    if (!ready) await new Promise((r) => setTimeout(r, 250));
  }
  if (!ready) throw new Error(`server not ready within 40s: ${log}`);

  const get = async (p) => {
    const r = await fetch(`${base}${p}`);
    return { status: r.status, body: await r.json().catch(() => ({})) };
  };
  /**
   * Insert answers: [{ username, q, outcome, timeMs?, at? }] where q is a bank
   * question. `at` defaults to now (in order, one millisecond apart).
   */
  const seed = (answers) => {
    const { DatabaseSync } = require('node:sqlite');
    const h = new DatabaseSync(db);
    try {
      const st = h.prepare(
        `INSERT INTO gate_attempts(username, question_id, paper, exam, year, subject, topic, type, response, outcome, marks, time_ms, mode, created_at)
         VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
      );
      let t = Date.now();
      for (const a of answers) {
        const q = a.q;
        st.run(a.username, q.id, q.paper || null, q.exam || null, Number(q.year) || null, a.subject ?? q.subject ?? null, a.topic ?? q.topic ?? null,
          q.type || null, null, a.outcome, a.outcome === 'correct' ? 1 : 0, a.timeMs ?? 0, 'practice', a.at ?? t++);
      }
    } finally {
      h.close();
    }
  };
  const stop = async () => {
    const done = new Promise((r) => proc.once('exit', r));
    proc.kill('SIGKILL');
    await done;
  };
  return { base, get, seed, stop };
}

module.exports = { startGateServer };
