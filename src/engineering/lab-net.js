/*
  The lab's live probes (phase P29; docs/engineering/ENGINES.md §4,
  FEATURES.md B13, RISKS.md R13, R25, R34): learners see their own
  connection, as it happens.

  - GET /lab/net/dns?name=&type=  an iterative DNS lookup of our own, streamed
    as Server-Sent Events: every real question our server sends (to a root
    server, then the top-level-domain servers, then the domain's own) and
    every answer, parsed by our own parser (dns-message.js), with timings.
    Each event is a C2 EngineEvent of the 'wire' engine.
  - GET /lab/net/ping  a tiny answer the browser may time (Timing-Allow-Origin)
    and that the site, the desktop app and the fresh-connection names
    (<random>.probe.nexoraguru.in) may call (CORS). Its Resource Timing entry
    gives the learner's own DNS, connect, TLS, waiting and download times.
  - GET /lab/net/panel  the hub's live panel data: which probes are live, and
    what our server saw of this connection (HTTP and TLS versions as Caddy
    reports them, R25's fallback for the hello reader).
  - The TLS hello reader is its own small server (tls-hello.js,
    createHelloServer), reached at hello.lab.nexoraguru.in through Caddy's
    layer-4 pass-through (deploy/lab-net/).

  Safety (R13, R25), each rule in code below: the resolver only asks about
  names learners type, validated as public domain names; it sends only
  ordinary iterative queries (no recursion asked, no zone transfers); it never
  sends a query to a private, loopback, link-local or otherwise reserved
  address; each lookup is bounded in queries, depth and time; lookups are
  rate-limited per address and capped in number at once; nothing is cached
  between lookups or learners; and the learner's own address is never sent to
  anyone (our server does the asking).
*/
'use strict';

const crypto = require('node:crypto');
const dgram = require('node:dgram');
const net = require('node:net');
const express = require('express');
const rateLimit = require('express-rate-limit');
const dns = require('./dns-message');

/* ------------------------------------------------------------ root servers */

/** The 13 root server addresses (IANA root hints, named.root, IPv4; b moved in 2023). */
const ROOTS = [
  { name: 'a.root-servers.net', ip: '198.41.0.4' },
  { name: 'b.root-servers.net', ip: '170.247.170.2' },
  { name: 'c.root-servers.net', ip: '192.33.4.12' },
  { name: 'd.root-servers.net', ip: '199.7.91.13' },
  { name: 'e.root-servers.net', ip: '192.203.230.10' },
  { name: 'f.root-servers.net', ip: '192.5.5.241' },
  { name: 'g.root-servers.net', ip: '192.112.36.4' },
  { name: 'h.root-servers.net', ip: '198.97.190.53' },
  { name: 'i.root-servers.net', ip: '192.36.148.17' },
  { name: 'j.root-servers.net', ip: '192.58.128.30' },
  { name: 'k.root-servers.net', ip: '193.0.14.129' },
  { name: 'l.root-servers.net', ip: '199.7.83.42' },
  { name: 'm.root-servers.net', ip: '202.12.27.33' },
];

/* ------------------------------------------------- addresses we never ask */

/** Special-purpose ranges (IANA IPv4 and IPv6 special-purpose registries) we never send to. */
const RESERVED = new net.BlockList();
for (const [a, p] of [
  ['0.0.0.0', 8], ['10.0.0.0', 8], ['100.64.0.0', 10], ['127.0.0.0', 8], ['169.254.0.0', 16], ['172.16.0.0', 12],
  ['192.0.0.0', 24], ['192.0.2.0', 24], ['192.88.99.0', 24], ['192.168.0.0', 16], ['198.18.0.0', 15], ['198.51.100.0', 24],
  ['203.0.113.0', 24], ['224.0.0.0', 4], ['240.0.0.0', 4],
])
  RESERVED.addSubnet(a, p, 'ipv4');
for (const [a, p] of [
  ['::', 128], ['::1', 128], ['64:ff9b:1::', 48], ['100::', 64], ['2001::', 23], ['2001:db8::', 32],
  ['2002::', 16], ['fc00::', 7], ['fe80::', 10], ['ff00::', 8],
])
  RESERVED.addSubnet(a, p, 'ipv6');

/** True for an address the resolver may send a query to. */
function isPublicAddress(ip) {
  const family = net.isIP(ip);
  if (!family) return false;
  // an IPv4-mapped IPv6 address is judged as the IPv4 address it carries
  const mapped = family === 6 && /^::ffff:(\d+\.\d+\.\d+\.\d+)$/i.exec(ip);
  if (mapped) return isPublicAddress(mapped[1]);
  // (a BlockList also matches IPv4 against IPv6 rules in mapped form, so the IPv6 list has no ::ffff:0:0/96)
  return !RESERVED.check(ip, family === 4 ? 'ipv4' : 'ipv6');
}

/* -------------------------------------------------------------- transports */

/** One query over UDP from a fresh socket (a new random source port each time). */
function udpExchange(ip, port, msg, timeoutMs, signal) {
  return new Promise((resolve, reject) => {
    const sock = dgram.createSocket(net.isIPv6(ip) ? 'udp6' : 'udp4');
    const id = msg.readUInt16BE(0);
    let done = false;
    const finish = (err, buf) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      if (signal) signal.removeEventListener('abort', onAbort);
      sock.close();
      if (err) reject(err);
      else resolve(buf);
    };
    const onAbort = () => finish(Object.assign(new Error('aborted'), { code: 'aborted' }));
    const timer = setTimeout(() => finish(Object.assign(new Error('timeout'), { code: 'timeout' })), timeoutMs);
    if (signal) signal.addEventListener('abort', onAbort, { once: true });
    sock.on('error', (e) => finish(Object.assign(e, { code: 'network' })));
    sock.on('message', (buf, rinfo) => {
      // answers only from the server we asked, for the question we asked (RFC 5452)
      if (rinfo.address !== ip || rinfo.port !== port || buf.length < 2 || buf.readUInt16BE(0) !== id) return;
      finish(null, buf);
    });
    sock.send(msg, port, ip, (e) => e && finish(Object.assign(e, { code: 'network' })));
  });
}

/** One query over TCP: two-byte length, then the message (RFC 1035 §4.2.2, RFC 7766). */
function tcpExchange(ip, port, msg, timeoutMs, signal) {
  return new Promise((resolve, reject) => {
    const sock = net.connect({ host: ip, port });
    let got = Buffer.alloc(0);
    let done = false;
    const finish = (err, buf) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      if (signal) signal.removeEventListener('abort', onAbort);
      sock.destroy();
      if (err) reject(err);
      else resolve(buf);
    };
    const onAbort = () => finish(Object.assign(new Error('aborted'), { code: 'aborted' }));
    const timer = setTimeout(() => finish(Object.assign(new Error('timeout'), { code: 'timeout' })), timeoutMs);
    if (signal) signal.addEventListener('abort', onAbort, { once: true });
    sock.on('connect', () => sock.write(dns.frameTcp(msg)));
    sock.on('error', (e) => finish(Object.assign(e, { code: 'network' })));
    sock.on('data', (chunk) => {
      got = Buffer.concat([got, chunk]);
      if (got.length > 65537) return finish(Object.assign(new Error('answer too long'), { code: 'network' }));
      if (got.length >= 2 && got.length >= 2 + got.readUInt16BE(0)) finish(null, got.subarray(2, 2 + got.readUInt16BE(0)));
    });
    sock.on('end', () => finish(Object.assign(new Error('connection closed'), { code: 'network' })));
  });
}

const realTransport = { udp: udpExchange, tcp: tcpExchange };

/* ---------------------------------------------------------------- resolver */

const RESOLVER_DEFAULTS = {
  /** queries in one lookup, every sub-lookup included */
  maxQueries: 30,
  /** servers tried for one step before giving up on it */
  triesPerStep: 3,
  /** CNAMEs followed */
  maxCnames: 8,
  /** lookups of a name server's own address, nested */
  maxDepth: 2,
  timeoutMs: 2000,
  deadlineMs: 12000,
  /** the bytes of each message sent along, for the Wire view's byte pane */
  maxHexBytes: 4096,
  port: 53,
};

const shuffle = (list, rand) => {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

/** A record as an event carries it. */
const recordOut = (r) => ({ name: r.name, type: r.type, ttl: r.ttl, data: r.data, at: r.at });

/**
  Look up `name` (type `type`) the way a resolver does, from a root server
  down, emitting C2 events through `emit`:
    dns.query   { id, server, serverName, zone, name, type, proto, depth, bytes, hex }
    dns.answer  { id, server, serverName, zone, depth, proto, ms, bytes, hex, rcode, aa, tc,
                  outcome: answer|referral|cname|nxdomain|nodata|truncated|refused,
                  answers, authority, additional, next? }
    dns.fail    { server, serverName, zone, depth, proto, ms, error: timeout|network|format|mismatch|refused-address }
    dns.done    { name, type, ok, outcome, records, ms, queries, error? }
  `t` on each event is microseconds since the lookup began (real time).
  Options: transport { udp, tcp }, roots, rand(), now() (ms, with fractions),
  signal (AbortSignal), allowAddress(ip) (tests only), and RESOLVER_DEFAULTS.
  Resolves to the dns.done data.
*/
async function resolve(qname, qtype, options = {}) {
  const o = { ...RESOLVER_DEFAULTS, ...options };
  const transport = o.transport || realTransport;
  const rand = o.rand || Math.random;
  const now = o.now || (() => performance.now());
  const allowAddress = o.allowAddress || isPublicAddress;
  const roots = o.roots || ROOTS;
  const emit = o.emit || (() => {});
  const t0 = now();
  let seq = 0;
  let queries = 0;
  const out = (kind, data) => emit({ seq: seq++, action: 0, t: Math.round((now() - t0) * 1000), kind, data });
  const name = dns.validateName(qname);
  const type = String(qtype || 'A').toUpperCase();
  if (!dns.ASKABLE.includes(type)) throw new Error(`Ask for one of ${dns.ASKABLE.join(', ')}.`);
  const over = () => now() - t0 > o.deadlineMs;

  class Stop extends Error {}
  const stop = (outcome, error) => Object.assign(new Stop(error || outcome), { outcome, error });

  /** Ask one server; returns the parsed answer or null after emitting dns.fail. */
  async function ask(server, zone, qn, qt, depth) {
    if (o.signal && o.signal.aborted) throw stop('aborted', 'aborted');
    if (over()) throw stop('error', 'deadline');
    if (queries >= o.maxQueries) throw stop('error', 'too-many-queries');
    if (!allowAddress(server.ip)) {
      out('dns.fail', { server: server.ip, serverName: server.name, zone, depth, proto: 'udp', ms: 0, error: 'refused-address' });
      return null;
    }
    let proto = 'udp';
    for (;;) {
      queries++;
      const id = crypto.randomInt(0, 0x10000);
      const msg = dns.buildQuery({ id, name: qn, type: qt, rd: false, edns: 1232 });
      out('dns.query', { id, server: server.ip, serverName: server.name, zone, name: qn, type: qt, proto, depth, bytes: msg.length, hex: dns.hex(msg) });
      const sent = now();
      let buf;
      try {
        buf = await transport[proto](server.ip, o.port, msg, o.timeoutMs, o.signal);
      } catch (e) {
        if (e.code === 'aborted') throw stop('aborted', 'aborted');
        out('dns.fail', { server: server.ip, serverName: server.name, zone, depth, proto, ms: round(now() - sent), error: e.code === 'timeout' ? 'timeout' : 'network' });
        return null;
      }
      const ms = round(now() - sent);
      let m;
      try {
        m = dns.parseMessage(buf);
      } catch {
        out('dns.fail', { server: server.ip, serverName: server.name, zone, depth, proto, ms, error: 'format' });
        return null;
      }
      const q = m.questions[0];
      if (m.id !== id || !m.flags.qr || !q || !dns.sameName(q.name, qn) || q.type !== qt) {
        out('dns.fail', { server: server.ip, serverName: server.name, zone, depth, proto, ms, error: 'mismatch' });
        return null;
      }
      const base = {
        id,
        server: server.ip,
        serverName: server.name,
        zone,
        depth,
        proto,
        ms,
        bytes: buf.length,
        hex: dns.hex(buf.subarray(0, o.maxHexBytes)),
        rcode: m.rcode,
        aa: m.flags.aa,
        tc: m.flags.tc,
        answers: m.answers.map(recordOut),
        authority: m.authority.map(recordOut),
        additional: m.additional.map(recordOut),
      };
      // a cut-short answer over UDP: ask the same server again over TCP (RFC 7766 §5)
      if (m.flags.tc && proto === 'udp') {
        out('dns.answer', { ...base, outcome: 'truncated' });
        if (queries >= o.maxQueries) throw stop('error', 'too-many-queries');
        proto = 'tcp';
        continue;
      }
      return { m, base };
    }
  }

  /** Addresses of a name server: its glue, or a lookup of its own (nested, bounded). */
  async function addressesOf(nsName, glue, depth) {
    const found = glue.filter((r) => dns.sameName(r.name, nsName) && r.type === 'A').map((r) => r.data.address);
    if (found.length || depth >= o.maxDepth) return found;
    const sub = await walk(nsName, 'A', depth + 1);
    return sub.ok ? sub.records.filter((r) => r.type === 'A').map((r) => r.data.address) : [];
  }

  /** One full walk from the roots for (qn, qt). */
  async function walk(qn, qt, depth) {
    let zone = '.';
    let servers = shuffle(roots, rand).map((r) => ({ name: r.name, ip: r.ip }));
    let current = qn;
    let cnames = 0;
    const records = [];
    for (;;) {
      let got = null;
      let tried = 0;
      for (const server of servers) {
        if (tried >= o.triesPerStep) break;
        // a name server named without its address (no glue): look its address up only now, when it is needed
        if (!server.ip) {
          const ips = await addressesOf(server.name, server.glue, depth);
          server.ip = ips.find(allowAddress) || ips[0];
          if (!server.ip) continue;
        }
        tried++;
        const r = await ask(server, zone, current, qt, depth);
        if (!r) continue;
        if (r.m.rcode === 'NXDOMAIN') {
          out('dns.answer', { ...r.base, outcome: 'nxdomain' });
          return { ok: false, outcome: 'nxdomain', records };
        }
        if (r.m.rcode !== 'NOERROR') {
          out('dns.answer', { ...r.base, outcome: 'refused' });
          continue; // SERVFAIL, REFUSED…: the next server of the same zone
        }
        got = r;
        break;
      }
      if (!got) return { ok: false, outcome: 'error', error: servers.some((x) => x.ip) ? 'no-server-answered' : 'no-name-server-address', records };
      const { m, base } = got;

      // the answer itself, following a CNAME chain inside it
      let name = current;
      const chain = [];
      for (let hop = 0; hop <= o.maxCnames; hop++) {
        const direct = m.answers.filter((r) => dns.sameName(r.name, name) && r.type === qt);
        if (direct.length) {
          chain.push(...direct);
          break;
        }
        const cname = m.answers.find((r) => dns.sameName(r.name, name) && r.type === 'CNAME');
        if (!cname || qt === 'CNAME') break;
        chain.push(cname);
        name = cname.data.target;
      }
      if (chain.length && chain[chain.length - 1].type === qt) {
        out('dns.answer', { ...base, outcome: 'answer' });
        records.push(...chain.map(recordOut));
        return { ok: true, outcome: 'answer', records };
      }
      if (chain.length) {
        // the answer ends in a CNAME whose target this server did not give: start again from the roots
        out('dns.answer', { ...base, outcome: 'cname', next: name });
        records.push(...chain.map(recordOut));
        cnames += chain.length;
        if (cnames > o.maxCnames) return { ok: false, outcome: 'error', error: 'cname-loop', records };
        current = name;
        zone = '.';
        servers = shuffle(roots, rand).map((r) => ({ name: r.name, ip: r.ip }));
        continue;
      }

      // a referral: name servers for a zone closer to the name than the one we asked
      const ns = m.authority.filter((r) => r.type === 'NS' && dns.inZone(current, r.name) && !dns.sameName(r.name, zone) && dns.inZone(r.name, zone));
      if (!m.answers.length && ns.length) {
        const next = ns[0].name;
        out('dns.answer', { ...base, outcome: 'referral', next });
        // servers with glue first (no extra lookup); the others keep their names until they are needed
        const named = shuffle(ns.filter((r) => dns.sameName(r.name, next)), rand).map((r) => {
          const glue = m.additional.filter((g) => dns.sameName(g.name, r.data.target) && g.type === 'A').map((g) => g.data.address);
          return { name: r.data.target, ip: glue.find(allowAddress) || glue[0] || null, glue: m.additional };
        });
        zone = next;
        servers = [...named.filter((x) => x.ip), ...named.filter((x) => !x.ip)];
        continue;
      }

      // no records of that type (an authoritative answer with only an SOA)
      if (m.flags.aa || m.authority.some((r) => r.type === 'SOA')) {
        out('dns.answer', { ...base, outcome: 'nodata' });
        return { ok: false, outcome: 'nodata', records };
      }
      out('dns.answer', { ...base, outcome: 'refused' });
      return { ok: false, outcome: 'error', error: 'lame-delegation', records };
    }
  }

  let result;
  try {
    result = await walk(name, type, 0);
  } catch (e) {
    if (!(e instanceof Stop)) throw e;
    result = { ok: false, outcome: e.outcome === 'aborted' ? 'aborted' : 'error', error: e.error, records: [] };
  }
  const done = { name, type, ok: result.ok, outcome: result.outcome, records: result.records, ms: round(now() - t0), queries };
  if (result.error) done.error = result.error;
  out('dns.done', done);
  return done;
}

const round = (ms) => Math.round(ms * 10) / 10;

/* ------------------------------------------------------------------ router */

/** Origins allowed to call the lab's probes (CORS): the site and the desktop app's window (R34). */
function allowedOrigins(prod) {
  const list = ['https://nexoraguru.in', 'https://www.nexoraguru.in', 'http://127.0.0.1:47821'];
  if (!prod) list.push('http://localhost:5173', 'http://127.0.0.1:5173', 'http://localhost:3000');
  return list;
}

/** The fresh-connection names: <16 hex>.probe.nexoraguru.in (FEATURES.md B13). */
const PROBE_HOST = /^[a-z0-9]{8,32}\.probe\.nexoraguru\.in$/;

/** True when a request reached us from Caddy on this machine, so its X-Nx-* headers are Caddy's own. */
const fromLocalProxy = (req) => ['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(req.socket.remoteAddress);

/**
  The /lab/net router. Options (for tests): transport, roots, allowAddress,
  rate { windowMs, max }, maxConcurrent, resolver (RESOLVER_DEFAULTS),
  prod (CORS origins), helloUrl, fresh (whether *.probe works),
  dnsLive (false when the server cannot reach DNS: R25's Model fallback).
*/
function createLabNet(options = {}) {
  const prod = options.prod ?? process.env.NODE_ENV === 'production';
  const origins = new Set(options.origins || allowedOrigins(prod));
  const maxConcurrent = options.maxConcurrent ?? 8;
  const env = process.env;
  const status = {
    dns: options.dnsLive ?? env.LAB_NET_DNS !== 'off',
    hello: options.helloUrl ?? (env.LAB_HELLO_URL || ''),
    fresh: options.fresh ?? env.LAB_PROBE_FRESH === 'on',
  };
  let running = 0;
  const router = express.Router();

  // CORS and timing for every probe: the site and the app may call them, and the browser may time them
  router.use((req, res, next) => {
    const origin = req.headers.origin;
    if (origin && origins.has(origin)) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Vary', 'Origin');
    }
    res.setHeader('Timing-Allow-Origin', '*');
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Robots-Tag', 'noindex');
    if (req.method === 'OPTIONS') {
      res.setHeader('Access-Control-Allow-Methods', 'GET');
      res.setHeader('Access-Control-Max-Age', '600');
      return res.status(204).end();
    }
    next();
  });

  // the fresh-connection names answer the ping and nothing else
  router.use((req, res, next) => {
    const host = String(req.hostname || '').toLowerCase();
    if (PROBE_HOST.test(host) && req.path !== '/ping') return res.status(404).type('text/plain').send('Only /lab/net/ping answers here.');
    next();
  });

  router.get('/ping', (req, res) => {
    // a few bytes, never cached: the learner's own timings come from this answer
    res.status(200).type('text/plain').send('ok');
  });

  router.get('/panel', (req, res) => {
    const local = fromLocalProxy(req);
    const h = (n) => (local && req.headers[n] ? String(req.headers[n]).slice(0, 64) : null);
    res.json({
      probes: {
        dns: status.dns ? 'live' : 'model',
        hello: status.hello ? 'live' : h('x-nx-tls-version') ? 'caddy' : 'model',
        fresh: status.fresh ? 'live' : 'off',
      },
      helloUrl: status.hello || null,
      freshPattern: status.fresh ? 'https://<random>.probe.nexoraguru.in/lab/net/ping' : null,
      // what our server saw of this request, as Caddy reports it (null when not behind Caddy)
      connection: {
        httpVersion: h('x-nx-proto'),
        tlsVersion: h('x-nx-tls-version'),
        cipher: h('x-nx-tls-cipher'),
        alpn: h('x-nx-tls-alpn'),
        serverName: h('x-nx-tls-sni'),
      },
      server: { region: 'India (Azure, South Central India)' },
      at: new Date().toISOString(),
    });
  });

  const limiter = rateLimit({
    windowMs: options.rate?.windowMs ?? 60 * 1000,
    max: options.rate?.max ?? 12,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Too many lookups from your connection. Wait a minute.' },
  });

  router.get('/dns', limiter, async (req, res) => {
    let name;
    const type = String(req.query.type || 'A').toUpperCase();
    try {
      name = dns.validateName(req.query.name);
      if (!dns.ASKABLE.includes(type)) throw new Error(`Ask for one of ${dns.ASKABLE.join(', ')}.`);
    } catch (e) {
      return res.status(400).json({ error: e.message });
    }
    if (!status.dns) return res.status(503).json({ error: 'Live lookups are resting on this server. The lesson shows its model instead.', model: true });
    if (running >= maxConcurrent) return res.status(503).json({ error: 'Many people are looking names up right now. Try again in a few seconds.' });
    running++;
    const ac = new AbortController();
    res.on('close', () => ac.abort());
    res.status(200);
    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('X-Accel-Buffering', 'no');
    res.flushHeaders();
    const send = (ev) => {
      if (!res.writableEnded) res.write(`event: ${ev.kind}\ndata: ${JSON.stringify(ev)}\n\n`);
    };
    try {
      await resolve(name, type, { ...(options.resolver || {}), transport: options.transport, roots: options.roots, allowAddress: options.allowAddress, emit: send, signal: ac.signal });
    } catch (e) {
      send({ seq: -1, action: 0, t: 0, kind: 'dns.done', data: { name, type, ok: false, outcome: 'error', error: 'internal', records: [], ms: 0, queries: 0 } });
    } finally {
      running--;
      res.end();
    }
  });

  router.get('/', (req, res) => res.redirect(302, `${req.baseUrl}/panel`));
  router.status = status;
  return router;
}

module.exports = { createLabNet, resolve, isPublicAddress, udpExchange, tcpExchange, ROOTS, RESOLVER_DEFAULTS, PROBE_HOST, allowedOrigins };
