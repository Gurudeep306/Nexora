// Idempotency keys for writes (docs/redesign/02-shell.md §14, Nexora Ink 3.2).
//
// The client's lib/mutate.ts sends every write with an `Idempotency-Key`
// header and sends the same key again when the person presses Retry. A write
// whose answer was lost (a dropped connection, a timeout) is then done once:
// the second request gets the stored answer back instead of running again.
// The pattern follows Stripe's idempotent requests
// (https://docs.stripe.com/api/idempotent_requests) and the IETF draft
// "The Idempotency-Key HTTP Header Field"
// (https://datatracker.ietf.org/doc/draft-ietf-httpapi-idempotency-key-header/):
//   - keys are per signed-in member (one member's key never answers another's);
//   - an answer is kept 24 hours, in the cache store (idem_keys);
//   - the same key on a different method or address is refused (422);
//   - the same key while the first request is still running is refused (409);
//   - server errors (5xx) are not kept, so a retry runs again.
// Requests without the header, reads, and signed-out requests pass through.

const DAY_MS = 24 * 60 * 60 * 1000;
const KEY_RE = /^[A-Za-z0-9_.:-]{8,128}$/;
const WRITE_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);
const MAX_STORED = 256 * 1024;
const PRUNE_EVERY_MS = 10 * 60 * 1000;

function createIdempotency({ get, run, me, now = Date.now, ttlMs = DAY_MS }) {
  // id → the first request's phase: "running" (its handler has not answered: a
  // second one gets 409) or "saving" (answered; its answer is being stored: a
  // second one waits for that, then gets the replay instead of a false 409).
  const pending = new Map();
  let lastPrune = 0;

  function prune() {
    const t = now();
    if (t - lastPrune < PRUNE_EVERY_MS) return;
    lastPrune = t;
    run("DELETE FROM idem_keys WHERE created_at < ?", [t - ttlMs]).catch(() => {});
  }

  return async function idempotency(req, res, next) {
    const key = req.get("Idempotency-Key");
    if (!key || !WRITE_METHODS.has(req.method)) return next();
    const username = me();
    if (!username) return next();
    if (!KEY_RE.test(key)) {
      return res.status(400).json({ ok: false, code: "idem_bad_key", error: "The Idempotency-Key header must be 8–128 letters, digits or _ . : -" });
    }
    const path = String(req.originalUrl || req.url || "").split("?")[0];
    const id = `${username}\n${key}`;
    const first = pending.get(id);
    if (first?.phase === "saving") {
      await Promise.race([first.stored, new Promise((r) => setTimeout(r, 10_000))]);
    } else if (first) {
      return res.status(409).json({ ok: false, code: "idem_in_progress", error: "This change is still being saved." });
    }
    if (pending.has(id)) {
      return res.status(409).json({ ok: false, code: "idem_in_progress", error: "This change is still being saved." });
    }
    let markStored = () => {};
    const entry = { phase: "running", stored: new Promise((r) => (markStored = r)) };
    pending.set(id, entry);
    let released = false;
    const release = () => {
      if (!released) {
        released = true;
        if (pending.get(id) === entry) pending.delete(id);
        markStored();
      }
    };
    try {
      const row = await get(
        "SELECT method, path, status, response FROM idem_keys WHERE username = ? AND key = ? AND created_at >= ?",
        [username, key, now() - ttlMs],
      );
      if (row) {
        release();
        if (row.method !== req.method || row.path !== path) {
          return res.status(422).json({ ok: false, code: "idem_mismatch", error: "This Idempotency-Key was used for a different request." });
        }
        res.set("Idempotent-Replayed", "true");
        return res.status(Number(row.status)).type("application/json").send(row.response);
      }
    } catch {
      // The cache store is unreachable: run the request as if there were no key.
      release();
      return next();
    }

    // Keep the answer this request sends.
    let body = null;
    const send = res.send.bind(res);
    res.send = (payload) => {
      if (body === null && payload != null) {
        if (typeof payload === "string") body = payload;
        else if (Buffer.isBuffer(payload)) body = payload.toString("utf8");
        else if (typeof payload === "object") body = JSON.stringify(payload);
      }
      return send(payload);
    };
    const done = () => {
      const status = res.statusCode;
      const json = /json/i.test(String(res.get("Content-Type") || ""));
      if (status >= 500 || body === null || !json || body.length > MAX_STORED) return release();
      entry.phase = "saving";
      run(
        "INSERT OR REPLACE INTO idem_keys(username, key, method, path, status, response, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)",
        [username, key, req.method, path, status, body, now()],
      )
        .catch(() => {})
        .finally(release);
      prune();
    };
    res.on("finish", done);
    res.on("close", () => {
      if (!res.writableFinished) release();
    });
    next();
  };
}

module.exports = { createIdempotency, KEY_RE, DAY_MS };
