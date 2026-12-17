// A port the operating system says is free right now. Test files run in
// parallel; picking a random port from a fixed range let two servers (or an
// outgoing connection's ephemeral port) land on the same number now and then,
// and the second server failed to start.
//
// Two test files asking at the same moment can still be told the same port
// (one closes its probe, the other's probe gets the number just freed). The
// loser's server then fails to start while its health check is answered by the
// other file's server, and its tests fail in confusing ways (a 200 where 403
// was due, a 404 for an admin). So each port handed out is also reserved in a
// shared folder, and a port another test process holds is skipped.
const fs = require('node:fs');
const net = require('node:net');
const os = require('node:os');
const path = require('node:path');

const DIR = path.join(os.tmpdir(), 'nexora-test-ports');
const HOLD_MS = 15 * 60 * 1000; // a reservation older than a whole test run is stale
const mine = new Set();

process.once('exit', () => {
  for (const f of mine) {
    try { fs.unlinkSync(f); } catch {}
  }
});

function reserve(port) {
  const file = path.join(DIR, String(port));
  try {
    fs.mkdirSync(DIR, { recursive: true });
    try {
      if (Date.now() - fs.statSync(file).mtimeMs < HOLD_MS) return false;
      fs.rmSync(file, { force: true });
    } catch {}
    fs.writeFileSync(file, String(process.pid), { flag: 'wx' });
    mine.add(file);
    return true;
  } catch {
    return false;
  }
}

function probe() {
  return new Promise((resolve, reject) => {
    const s = net.createServer();
    s.unref();
    s.on('error', reject);
    s.listen(0, () => resolve(s));
  });
}

async function freePort() {
  // Keep earlier probes open while looking, so the system offers a new number.
  const held = [];
  try {
    for (let i = 0; i < 50; i++) {
      const s = await probe();
      held.push(s);
      const { port } = s.address();
      if (reserve(port)) return port;
    }
    throw new Error('no free port found');
  } finally {
    await Promise.all(held.map((s) => new Promise((r) => s.close(() => r()))));
  }
}

module.exports = { freePort };
