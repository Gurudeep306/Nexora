// Jobs: the one way the fetcher reaches outside sites (docs/jobs/README.md §17.2).
//
// Guards against server-side request forgery: https only (http is upgraded),
// ports 443/80, the host resolved once and the ADDRESS checked and pinned for
// the connection (so DNS rebinding can't swap in an internal address), private,
// loopback, link-local, CGNAT, multicast and metadata ranges refused in IPv4 and
// IPv6, redirects followed by hand and each hop checked, timeouts and a size
// cap, decompression capped. Conditional requests (ETag / Last-Modified).
//
// JOBS_VIA_PROXY=1 (a developer's machine behind a proxy only) sends requests
// through the global fetch instead; production never sets it.
'use strict';

const dns = require('dns');
const net = require('net');
const http = require('http');
const https = require('https');
const zlib = require('zlib');

const UA = 'NexoraGuruBot/1.0 (+https://nexoraguru.in/bot)';

class NetError extends Error {
  constructor(code, message, status) {
    super(message || code);
    this.code = code;
    this.status = status || null;
  }
}

/* ── Address checks ─────────────────────────────────────────────────────── */

function v4ToInt(ip) {
  return ip.split('.').reduce((a, b) => (a << 8) + (Number(b) & 255), 0) >>> 0;
}
const V4_BLOCKED = [
  ['0.0.0.0', 8], ['10.0.0.0', 8], ['100.64.0.0', 10], ['127.0.0.0', 8], ['169.254.0.0', 16],
  ['172.16.0.0', 12], ['192.0.0.0', 24], ['192.0.2.0', 24], ['192.88.99.0', 24], ['192.168.0.0', 16],
  ['198.18.0.0', 15], ['198.51.100.0', 24], ['203.0.113.0', 24], ['224.0.0.0', 4], ['240.0.0.0', 4],
].map(([base, bits]) => [v4ToInt(base), bits === 0 ? 0 : (~0 << (32 - bits)) >>> 0]);

/** Is this IP address one the fetcher must never connect to? */
function isBlockedAddress(ip) {
  const fam = net.isIP(ip);
  if (fam === 4) {
    const n = v4ToInt(ip);
    return V4_BLOCKED.some(([base, mask]) => (n & mask) >>> 0 === (base & mask) >>> 0);
  }
  if (fam === 6) {
    const a = ip.toLowerCase();
    // IPv4-mapped / compatible / NAT64 forms carry an IPv4 address: check that.
    const tail = /(?:^::ffff:|^::|^64:ff9b::)(\d+\.\d+\.\d+\.\d+)$/.exec(a);
    if (tail) return isBlockedAddress(tail[1]);
    const hexMapped = /^::ffff:([0-9a-f]{1,4}):([0-9a-f]{1,4})$/.exec(a);
    if (hexMapped) {
      const hi = parseInt(hexMapped[1], 16);
      const lo = parseInt(hexMapped[2], 16);
      return isBlockedAddress(`${hi >> 8}.${hi & 255}.${lo >> 8}.${lo & 255}`);
    }
    if (a === '::' || a === '::1') return true;
    const first = parseInt(a.split(':')[0] || '0', 16);
    if ((first & 0xfe00) === 0xfc00) return true; // fc00::/7 unique local
    if ((first & 0xffc0) === 0xfe80) return true; // fe80::/10 link-local
    if ((first & 0xff00) === 0xff00) return true; // multicast
    if (a.startsWith('2001:db8')) return true; // documentation
    return false;
  }
  return true; // not an IP at all
}

/** Hostnames that are not public names (or are IPs written oddly). */
function badHostname(host) {
  const h = String(host || '').toLowerCase().replace(/\.$/, '');
  if (!h || h.length > 253) return true;
  if (h === 'localhost' || h.endsWith('.localhost') || h.endsWith('.local') || h.endsWith('.internal') || h.endsWith('.home.arpa')) return true;
  if (net.isIP(h.replace(/^\[|\]$/g, ''))) return isBlockedAddress(h.replace(/^\[|\]$/g, ''));
  // Decimal, hex or octal IPv4 forms ("2130706433", "0x7f.1", "0177.0.0.1") are refused outright.
  if (/^[0-9.]+$/.test(h) || /^0x[0-9a-f.]+$/i.test(h) || /(^|\.)0x/i.test(h)) return true;
  if (!/^[a-z0-9.-]+$/.test(h) || !h.includes('.')) return true;
  return false;
}

/** A lookup that refuses blocked addresses: the address checked is the one connected to. */
function guardedLookup(hostname, options, cb) {
  const opts = typeof options === 'object' ? options : { family: options };
  dns.lookup(hostname, { ...opts, all: true }, (err, addrs) => {
    if (err) return cb(err);
    const list = (Array.isArray(addrs) ? addrs : [{ address: addrs, family: opts.family || 4 }]).filter((a) => !isBlockedAddress(a.address));
    if (!list.length) return cb(new NetError('blocked_address', `refused: ${hostname} resolves to a private address`));
    if (opts.all) return cb(null, list);
    cb(null, list[0].address, list[0].family);
  });
}

function checkUrl(raw) {
  let u;
  try { u = new URL(raw); } catch { throw new NetError('bad_url', 'not a URL'); }
  if (u.protocol === 'http:') u.protocol = 'https:';
  if (u.protocol !== 'https:') throw new NetError('bad_scheme', 'only https');
  if (u.username || u.password) throw new NetError('bad_url', 'credentials in URL');
  if (u.port && u.port !== '443') throw new NetError('bad_port', 'only port 443');
  if (badHostname(u.hostname)) throw new NetError('blocked_host', `refused host ${u.hostname}`);
  return u;
}

/* ── Requests ───────────────────────────────────────────────────────────── */

const agent = new https.Agent({ keepAlive: true, maxSockets: 4, lookup: guardedLookup });

function rawRequest(u, { method = 'GET', headers = {}, body = null, timeoutMs = 20000, maxBytes = 5 * 1024 * 1024 } = {}) {
  return new Promise((resolve, reject) => {
    const req = https.request(
      { protocol: 'https:', hostname: u.hostname, port: 443, path: u.pathname + u.search, method, agent, servername: u.hostname,
        headers: { 'user-agent': UA, 'accept-encoding': 'gzip, deflate, br', ...headers, ...(body ? { 'content-length': Buffer.byteLength(body) } : {}) } },
      (res) => {
        const enc = String(res.headers['content-encoding'] || '').toLowerCase();
        let stream = res;
        if (enc === 'gzip') stream = res.pipe(zlib.createGunzip());
        else if (enc === 'deflate') stream = res.pipe(zlib.createInflate());
        else if (enc === 'br') stream = res.pipe(zlib.createBrotliDecompress());
        const chunks = [];
        let size = 0;
        stream.on('data', (c) => {
          size += c.length;
          if (size > maxBytes) { req.destroy(new NetError('too_large', `answer over ${maxBytes} bytes`)); stream.destroy(); return; }
          chunks.push(c);
        });
        stream.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body: Buffer.concat(chunks) }));
        stream.on('error', reject);
      },
    );
    req.setTimeout(timeoutMs, () => req.destroy(new NetError('timeout', 'timed out')));
    req.on('error', reject);
    if (body) req.write(body);
    req.end();
  });
}

async function viaProxy(u, { method = 'GET', headers = {}, body = null, timeoutMs = 20000, maxBytes = 5 * 1024 * 1024 } = {}) {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), timeoutMs);
  try {
    const r = await fetch(u.toString(), { method, headers: { 'user-agent': UA, ...headers }, body, redirect: 'manual', signal: ctl.signal });
    const buf = Buffer.from(await r.arrayBuffer());
    if (buf.length > maxBytes) throw new NetError('too_large', 'answer too large');
    return { status: r.status, headers: Object.fromEntries(r.headers), body: buf };
  } finally { clearTimeout(t); }
}

/**
 * One request with redirects followed by hand (each hop checked).
 * Returns { status, headers, body (Buffer), url, notModified }.
 */
async function request(url, opts = {}) {
  let u = checkUrl(url);
  const send = process.env.JOBS_VIA_PROXY === '1' ? viaProxy : rawRequest;
  for (let hop = 0; hop <= 5; hop++) {
    const res = await send(u, opts);
    if ([301, 302, 303, 307, 308].includes(res.status) && res.headers.location) {
      u = checkUrl(new URL(res.headers.location, u).toString());
      if (res.status === 303) opts = { ...opts, method: 'GET', body: null };
      continue;
    }
    return { ...res, url: u.toString(), notModified: res.status === 304 };
  }
  throw new NetError('too_many_redirects', 'more than 5 redirects');
}

/** GET JSON. `cache` = { etag, lastModified } → sends a conditional request. */
async function getJson(url, { cache, headers, timeoutMs, maxBytes } = {}) {
  const h = { accept: 'application/json', ...(headers || {}) };
  if (cache?.etag) h['if-none-match'] = cache.etag;
  if (cache?.lastModified) h['if-modified-since'] = cache.lastModified;
  const r = await request(url, { headers: h, timeoutMs, maxBytes: maxBytes || 15 * 1024 * 1024 });
  if (r.notModified) return { notModified: true, status: 304 };
  if (r.status === 404 || r.status === 410) throw new NetError('not_found', `HTTP ${r.status}`, r.status);
  if (r.status === 429) throw new NetError('rate_limited', 'HTTP 429', 429);
  if (r.status < 200 || r.status >= 300) throw new NetError('http_error', `HTTP ${r.status}`, r.status);
  let data;
  try { data = JSON.parse(r.body.toString('utf8')); } catch { throw new NetError('bad_json', 'answer was not JSON'); }
  return { data, status: r.status, etag: r.headers.etag || null, lastModified: r.headers['last-modified'] || null };
}

async function postJson(url, payload, { headers, timeoutMs, maxBytes } = {}) {
  const r = await request(url, { method: 'POST', body: JSON.stringify(payload), headers: { 'content-type': 'application/json', accept: 'application/json', ...(headers || {}) }, timeoutMs, maxBytes: maxBytes || 10 * 1024 * 1024 });
  if (r.status === 404 || r.status === 410) throw new NetError('not_found', `HTTP ${r.status}`, r.status);
  if (r.status < 200 || r.status >= 300) throw new NetError('http_error', `HTTP ${r.status}`, r.status);
  try { return { data: JSON.parse(r.body.toString('utf8')), status: r.status }; } catch { throw new NetError('bad_json', 'answer was not JSON'); }
}

async function getText(url, { headers, timeoutMs, maxBytes } = {}) {
  const r = await request(url, { headers: { accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.5', ...(headers || {}) }, timeoutMs, maxBytes });
  if (r.status === 404 || r.status === 410) throw new NetError('not_found', `HTTP ${r.status}`, r.status);
  if (r.status < 200 || r.status >= 300) throw new NetError('http_error', `HTTP ${r.status}`, r.status);
  return { text: r.body.toString('utf8'), status: r.status, url: r.url, headers: r.headers };
}

async function getBuffer(url, { maxBytes = 20 * 1024 * 1024, timeoutMs = 30000 } = {}) {
  const r = await request(url, { maxBytes, timeoutMs });
  if (r.status < 200 || r.status >= 300) throw new NetError('http_error', `HTTP ${r.status}`, r.status);
  return { body: r.body, headers: r.headers, url: r.url };
}

/* ── robots.txt (for pages, not the job systems' APIs) ──────────────────── */

const robotsCache = new Map();
async function robotsAllows(url) {
  const u = checkUrl(url);
  const key = u.origin;
  let rules = robotsCache.get(key);
  if (!rules || rules.at < Date.now() - 24 * 3600e3) {
    let text = '';
    try { text = (await getText(`${u.origin}/robots.txt`, { maxBytes: 512 * 1024, timeoutMs: 8000 })).text; } catch { text = ''; }
    rules = { at: Date.now(), list: parseRobots(text) };
    robotsCache.set(key, rules);
  }
  return robotsVerdict(rules.list, u.pathname + u.search);
}

/** robots.txt → [{ allow, path }] for our agent (or *). */
function parseRobots(text) {
  const groups = [];
  let cur = null;
  let lastWasAgent = false;
  for (const line of String(text || '').split(/\r?\n/)) {
    const l = line.replace(/#.*/, '').trim();
    const m = /^([a-z-]+)\s*:\s*(.*)$/i.exec(l);
    if (!m) continue;
    const k = m[1].toLowerCase();
    const v = m[2].trim();
    if (k === 'user-agent') {
      if (!lastWasAgent) { cur = { agents: [], rules: [] }; groups.push(cur); }
      cur.agents.push(v.toLowerCase());
      lastWasAgent = true;
    } else {
      lastWasAgent = false;
      if (cur && (k === 'allow' || k === 'disallow')) cur.rules.push({ allow: k === 'allow', path: v });
    }
  }
  const mine = groups.find((g) => g.agents.some((a) => a && 'nexoragurubot'.includes(a) && a !== '*'));
  const any = groups.find((g) => g.agents.includes('*'));
  return (mine || any || { rules: [] }).rules;
}
function robotsVerdict(rules, p) {
  let best = null;
  for (const r of rules) {
    if (!r.path) continue;
    const re = new RegExp(`^${r.path.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\\\$$/, '$')}`);
    if (re.test(p) && (!best || r.path.length > best.path.length || (r.path.length === best.path.length && r.allow))) best = r;
  }
  return !best || best.allow;
}

module.exports = { request, getJson, postJson, getText, getBuffer, robotsAllows, parseRobots, robotsVerdict, isBlockedAddress, badHostname, checkUrl, guardedLookup, NetError, UA };
