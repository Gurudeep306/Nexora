#!/usr/bin/env node
// A local NexoraGuru to look at and check pages against, with no setup.
//
//   PORT=3300 node scripts/demo.js        # http://localhost:3300, user "owner" / "owner123"
//
// Starts the real server against a throwaway SQLite file and signs up the
// owner. The client/scripts/check-*.cjs scripts sign in with that account.
// (This replaces scripts/hive-demo.js, which went with Hive to its own
// repository, hivedev.)
const path = require("node:path");
const fs = require("node:fs");
const os = require("node:os");
const { spawn } = require("node:child_process");

const PORT = Number(process.env.PORT || 3300);
const OWNER = process.env.DEMO_OWNER || "owner";
const PASSWORD = "owner123";

async function main() {
  const dbPath = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "nexora-demo-")), "demo.db");
  const base = `http://localhost:${PORT}`;
  const proc = spawn(process.execPath, ["src/server.js"], {
    cwd: path.join(__dirname, ".."),
    env: { ...process.env, PORT: String(PORT), NODE_ENV: "development", DB_PATH: dbPath, DISABLE_PUPPETEER: "1", DISABLE_SCRAPER: "1", STATEMENT_BACKFILL: "0", OWNER_USERNAME: OWNER },
    stdio: ["ignore", "pipe", "pipe"],
  });
  let log = "";
  proc.stdout.on("data", (d) => (log += d));
  proc.stderr.on("data", (d) => (log += d));
  process.on("SIGINT", () => (proc.kill(), process.exit(0)));
  process.on("SIGTERM", () => (proc.kill(), process.exit(0)));
  for (let i = 0; ; i++) {
    try {
      if ((await fetch(`${base}/api/health`)).ok) break;
    } catch {}
    if (proc.exitCode !== null || i > 200) throw new Error(`server failed:\n${log}`);
    await new Promise((r) => setTimeout(r, 250));
  }
  const r = await fetch(`${base}/api/user/register`, { method: "POST", headers: { "Content-Type": "application/json", Origin: base }, body: JSON.stringify({ username: OWNER, password: PASSWORD }) });
  if (!r.ok) throw new Error(`register → ${r.status} ${await r.text()}`);
  if (process.env.DEMO_LOG) proc.stdout.pipe(process.stdout), proc.stderr.pipe(process.stderr);
  console.log(`\nNexoraGuru demo ready → ${base}   (sign in as ${OWNER} / ${PASSWORD})\n`);
}

main().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
