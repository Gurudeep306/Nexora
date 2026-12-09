/*
  The lab server base (phase P05; docs/engineering/RISKS.md R13): the course's
  real server apps, served on the live site under /lab/<app>/ so learners can
  open them in their own browser and see what the Browser model predicted.

  The apps are ours (content/engineering/lab-apps/<app>/), written with the
  course's framework nexora:server, the same file the Sandbox runs in jsrun
  (client/src/engineering/engines/sandbox/server.js), here run in plain Node.

  Safety (R13), each rule in code below:
  - Memory only. Each visitor has their own data, keyed by a lab-only cookie
    (nx_lab, Path=/lab, HttpOnly, SameSite=Lax), kept for one hour from the
    first visit. At most MAX_VISITORS visitors and ROWS_PER_STORE rows in each
    store; the oldest go first. Nothing is written to the database.
  - Strict rate limits per address. The apps make no payments, send no email
    and call nothing outside: nexora:server has no network.
  - The lab never reads or sets the site's cookies. It is mounted before the
    session middleware; requests reach an app with only the app's own cookies,
    which the lab names lab_<app>_<name> and scopes to /lab/<app>/. The site's
    sign-in cookie is never passed on.
  - /lab passes the site's private mode, and only /lab (src/authz/access.js).

  Serving under a path: an app writes absolute paths ("/cart"). The lab adds
  /lab/<app> to Location, to Set-Cookie paths, and to href, action and src
  attributes that start with "/" in HTML answers. On the lab's own host
  (lab.nexoraguru.in, phase P13) none of this rewriting is needed.
*/
'use strict';

const crypto = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const express = require('express');
const rateLimit = require('express-rate-limit');

const ROOT = path.join(__dirname, '..', '..');
const FRAMEWORK = path.join(ROOT, 'client', 'src', 'engineering', 'engines', 'sandbox', 'server.js');
const APPS_DIR = path.join(ROOT, 'content', 'engineering', 'lab-apps');

const DEFAULTS = {
  ttlMs: 60 * 60 * 1000,
  maxVisitors: 500,
  rowsPerStore: 50,
  rate: { windowMs: 60 * 1000, max: 60 },
  requestTimeoutMs: 5000,
  maxBodyBytes: 64 * 1024,
};

const VISITOR_COOKIE = 'nx_lab';
const APP_NAME = /^[a-z0-9-]{1,32}$/;

/** cookies from a Cookie header, in order */
function parseCookieHeader(header) {
  const out = [];
  for (const part of String(header || '').split(';')) {
    const eq = part.indexOf('=');
    if (eq < 0) continue;
    out.push([part.slice(0, eq).trim(), part.slice(eq + 1).trim()]);
  }
  return out;
}

/** Load one app: the framework and the app's files, copied to a private folder so the app's import of nexora:server resolves to the framework. */
async function loadApp(name, dir, workDir) {
  const target = path.join(workDir, name);
  fs.mkdirSync(target, { recursive: true });
  fs.writeFileSync(path.join(target, 'package.json'), '{ "type": "module" }');
  fs.copyFileSync(FRAMEWORK, path.join(target, 'nexora-server.js'));
  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.js'))) {
    const src = fs.readFileSync(path.join(dir, f), 'utf8').replace(/(['"])nexora:server\1/g, "'./nexora-server.js'");
    fs.writeFileSync(path.join(target, f), src);
  }
  const framework = await import(pathToFileURL(path.join(target, 'nexora-server.js')).href);
  await import(pathToFileURL(path.join(target, 'server.js')).href);
  return { name, framework, queue: Promise.resolve() };
}

/** Rewrite an app's answer for serving under `base` (/lab/<app>); `prefix` names its cookies. */
function rewriteResponse(res, base, prefix) {
  const headers = [];
  for (const [n, v] of res.headers) {
    const k = n.toLowerCase();
    if (k === 'location') headers.push([n, v.startsWith('/') && !v.startsWith('//') ? base + v : v]);
    else if (k === 'set-cookie') {
      const parts = v.split(';');
      const eq = parts[0].indexOf('=');
      if (eq < 1) continue;
      const cname = parts[0].slice(0, eq).trim();
      let hasPath = false;
      const attrs = [];
      for (const a of parts.slice(1)) {
        const an = a.split('=')[0].trim().toLowerCase();
        // the lab's cookies are host-only and stay under the app's path
        if (an === 'domain') continue;
        if (an === 'path') {
          hasPath = true;
          const p = a.slice(a.indexOf('=') + 1).trim();
          attrs.push(` Path=${p.startsWith('/') ? base + (p === '/' ? '/' : p) : base + '/'}`);
          continue;
        }
        attrs.push(a);
      }
      if (!hasPath) attrs.push(` Path=${base}/`);
      headers.push([n, `${prefix}${cname}=${parts[0].slice(eq + 1).trim()};${attrs.join(';')}`]);
    } else headers.push([n, v]);
  }
  let body = res.body;
  const type = (headers.find(([n]) => n.toLowerCase() === 'content-type') || [])[1] || '';
  if (/^text\/html/i.test(type)) {
    const html = Buffer.from(body).toString('utf8').replace(/(\s(?:href|action|src)\s*=\s*)(["'])\/(?!\/)/gi, (m, a, q) => `${a}${q}${base}/`);
    body = Buffer.from(html, 'utf8');
    for (const h of headers) if (h[0].toLowerCase() === 'content-length') h[1] = String(body.length);
  }
  return { status: res.status, headers, body };
}

/**
  The /lab router. Options (for tests): appsDir, ttlMs, maxVisitors,
  rowsPerStore, rate { windowMs, max }, secure (Secure cookies), now() (ms),
  observe(request) (the differential suite's log of what each app received).
*/
function createLab(options = {}) {
  const opts = { ...DEFAULTS, ...options, rate: { ...DEFAULTS.rate, ...(options.rate || {}) } };
  const now = opts.now || (() => Date.now());
  const appsDir = opts.appsDir || APPS_DIR;
  const workDir = fs.mkdtempSync(path.join(os.tmpdir(), 'nexora-lab-'));
  const visitors = new Map(); // id → { created, scopes: { app: scope } }, oldest first
  const names = fs.existsSync(appsDir) ? fs.readdirSync(appsDir).filter((n) => APP_NAME.test(n) && fs.existsSync(path.join(appsDir, n, 'server.js'))) : [];
  const apps = new Map();
  const loading = Promise.all(names.map(async (n) => apps.set(n, await loadApp(n, path.join(appsDir, n), workDir))));

  function sweep() {
    const t = now();
    for (const [id, v] of visitors) {
      if (t - v.created < opts.ttlMs) break;
      visitors.delete(id);
    }
  }

  const visitorId = (v) => {
    for (const [id, x] of visitors) if (x === v) return id;
    return null;
  };

  function visitorFor(req, res) {
    sweep();
    const given = parseCookieHeader(req.headers.cookie).find(([n]) => n === VISITOR_COOKIE);
    const id = given && /^[a-f0-9]{32}$/.test(given[1]) ? given[1] : null;
    if (id && visitors.has(id)) return visitors.get(id);
    while (visitors.size >= opts.maxVisitors) visitors.delete(visitors.keys().next().value);
    const fresh = crypto.randomBytes(16).toString('hex');
    const v = { created: now(), scopes: {} };
    visitors.set(fresh, v);
    const maxAge = Math.floor(opts.ttlMs / 1000);
    res.append('Set-Cookie', `${VISITOR_COOKIE}=${fresh}; Path=/lab; Max-Age=${maxAge}; HttpOnly; SameSite=Lax${opts.secure ? '; Secure' : ''}`);
    return v;
  }

  const router = express.Router();
  router.use(rateLimit({ windowMs: opts.rate.windowMs, max: opts.rate.max, standardHeaders: true, legacyHeaders: false, message: 'Too many lab requests. Wait a minute.' }));
  router.use(express.raw({ type: () => true, limit: opts.maxBodyBytes }));
  router.get('/', (req, res) => {
    res.set('Cache-Control', 'no-store').type('text/plain').send(`The Nexora Engineering lab. Apps: ${[...apps.keys()].sort().join(', ') || 'none'}.`);
  });
  router.all(/^\/([a-z0-9-]{1,32})(\/.*)?$/, async (req, res) => {
    await loading;
    const name = req.params[0];
    const app = apps.get(name);
    if (!app) return res.status(404).type('text/plain').send('No such lab app.');
    const rest = req.params[1] || '/';
    const query = req.originalUrl.includes('?') ? req.originalUrl.slice(req.originalUrl.indexOf('?')) : '';
    const visitor = visitorFor(req, res);
    const prefix = `lab_${name.replace(/-/g, '_')}_`;
    const headers = [];
    for (let i = 0; i < req.rawHeaders.length; i += 2) {
      const k = req.rawHeaders[i].toLowerCase();
      if (k === 'cookie') continue;
      headers.push([req.rawHeaders[i], req.rawHeaders[i + 1]]);
    }
    // only the app's own cookies go to the app, under the names it gave them
    const own = parseCookieHeader(req.headers.cookie).filter(([n]) => n.startsWith(prefix)).map(([n, v]) => `${n.slice(prefix.length)}=${v}`);
    if (own.length) headers.push(['Cookie', own.join('; ')]);
    const body = Buffer.isBuffer(req.body) ? req.body : Buffer.alloc(0);
    const request = { method: req.method, url: rest + query, headers, body: body.toString('base64') };
    // the differential suite watches what the app received (never used on the live site)
    if (opts.observe) opts.observe({ app: name, visitor: visitorId(visitor), method: req.method, path: rest + query, body: body.toString('utf8') });

    // one request at a time per app: the visitor's data is the app's current scope while it runs
    const run = app.queue.then(async () => {
      const scope = visitor.scopes[name] || (visitor.scopes[name] = {});
      const prev = app.framework.__useScope(scope, opts.rowsPerStore);
      let timer;
      try {
        return await Promise.race([
          app.framework.__dispatch(request),
          new Promise((resolve) => {
            timer = setTimeout(() => resolve({ status: 504, headers: [['Content-Type', 'text/plain']], body: Buffer.from('The lab app took too long.').toString('base64') }), opts.requestTimeoutMs);
          }),
        ]);
      } finally {
        clearTimeout(timer);
        app.framework.__useScope(prev, 0);
      }
    });
    app.queue = run.catch(() => {});
    let out;
    try {
      out = await run;
    } catch (e) {
      out = { status: 500, headers: [['Content-Type', 'text/plain']], body: Buffer.from('The lab app failed.').toString('base64') };
    }
    const answer = rewriteResponse({ status: out.status, headers: out.headers, body: Buffer.from(out.body, 'base64') }, `/lab/${name}`, prefix);
    res.status(answer.status);
    for (const [n, v] of answer.headers) {
      if (n.toLowerCase() === 'set-cookie') res.append('Set-Cookie', v);
      else res.setHeader(n, v);
    }
    res.setHeader('X-Robots-Tag', 'noindex');
    res.end(answer.body);
  });
  router.ready = loading;
  router.visitors = visitors;
  return router;
}

module.exports = { createLab, rewriteResponse, parseCookieHeader, VISITOR_COOKIE, DEFAULTS };
