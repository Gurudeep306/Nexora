/*
  The quality rig's server side (phase P10; CONTRACTS.md C7):

  - Device error reports. When an engine or view fails on a learner's
    device, the page sends the lesson, step, engine, version, the error's
    class and a few function names from our own code. Nothing else is
    accepted: never the learner's code, answers, the error's message text
    or who they are (REVIEW-PERSPECTIVES.md §13). Stored as a count per day.
  - The weekly health job's report (.github/workflows/engineering-health.yml),
    checked here before it is stored for the staff page.
*/
'use strict';

const crypto = require('node:crypto');

const ID = /^[a-z0-9][a-z0-9-]{0,47}$/;
const VERSION = /^[0-9][0-9.]{0,15}$/;
const NAME = /^[A-Za-z][A-Za-z0-9_]{0,47}$/;
/** A function name from a stack frame: identifiers, dots and angle brackets ("Stage.<anonymous>"); no paths, no spaces. */
const FRAME = /^[A-Za-z_$<][A-Za-z0-9_$.<>]{0,79}$/;
const MAX_FRAMES = 5;

/** The report when it has exactly the allowed shape, else null. */
function validDeviceError(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return null;
  const allowed = new Set(['lesson', 'step', 'engine', 'version', 'name', 'frames']);
  if (Object.keys(body).some((k) => !allowed.has(k))) return null;
  const { lesson, step, engine, version, name, frames } = body;
  if (![lesson, step, engine].every((v) => typeof v === 'string' && ID.test(v))) return null;
  if (typeof version !== 'string' || !VERSION.test(version)) return null;
  if (typeof name !== 'string' || !NAME.test(name)) return null;
  if (!Array.isArray(frames) || frames.length > MAX_FRAMES || !frames.every((f) => typeof f === 'string' && FRAME.test(f))) return null;
  return { lesson, step, engine, version, name, frames: [...frames] };
}

const RUN = /^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/actions\/runs\/\d+$/;

/** The health job's report when it has the shape the staff page reads, else null. */
function validHealthReport(report) {
  if (!report || typeof report !== 'object') return null;
  const { at, ok, run, checks } = report;
  if (typeof at !== 'string' || Number.isNaN(Date.parse(at)) || typeof ok !== 'boolean') return null;
  if (typeof run !== 'string' || !RUN.test(run)) return null;
  if (!Array.isArray(checks) || !checks.length || checks.length > 50) return null;
  const out = [];
  for (const c of checks) {
    if (!c || typeof c.name !== 'string' || !c.name || c.name.length > 80 || typeof c.ok !== 'boolean') return null;
    if (c.detail !== undefined && (typeof c.detail !== 'string' || c.detail.length > 2000)) return null;
    out.push({ name: c.name, ok: c.ok, ...(c.detail ? { detail: c.detail } : {}) });
  }
  // The job's verdict must agree with its checks.
  if (ok !== out.every((c) => c.ok)) return null;
  return { at: new Date(at).toISOString(), ok, run, checks: out };
}

/** The health job's bearer token matches the server's (constant time); false when none is set. */
function healthTokenOk(header, token = process.env.ENG_HEALTH_TOKEN) {
  if (!token) return false;
  const m = /^Bearer (.+)$/.exec(String(header || ''));
  if (!m) return false;
  const a = crypto.createHash('sha256').update(m[1]).digest();
  const b = crypto.createHash('sha256').update(token).digest();
  return crypto.timingSafeEqual(a, b);
}

/** Per-address limit for the anonymous error report (in memory). */
function ipLimiter(max, windowMs) {
  const hits = new Map();
  return (req, res, next) => {
    const key = req.ip || 'unknown';
    const now = Date.now();
    let h = hits.get(key);
    if (!h || now - h.start >= windowMs) {
      h = { start: now, n: 0 };
      hits.set(key, h);
      if (hits.size > 5000) for (const [k, v] of hits) if (now - v.start >= windowMs) hits.delete(k);
    }
    if (++h.n > max) return res.status(429).json({ error: 'eng.ui.slow-down' });
    next();
  };
}

module.exports = { validDeviceError, validHealthReport, healthTokenOk, ipLimiter, MAX_FRAMES };
