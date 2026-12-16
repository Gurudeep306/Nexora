/*
  The TLS hello reader (phase P29; docs/engineering/ENGINES.md §4, FEATURES.md
  B13, RISKS.md R25).

  A browser's first message on a TLS connection is its ClientHello: the TLS
  versions it speaks, the cipher suites and key-exchange groups it offers,
  the key shares it already computed, the application protocols it wants
  (ALPN), the name it is looking for (SNI) and more. Our own parser reads it
  field by field (RFC 8446 §4.1.2 and the extension RFCs named below), every
  field with its byte range so the Wire view can light the bytes.

  createHelloServer() is the lab address hello.lab.nexoraguru.in: Caddy
  passes those connections to it unread (deploy/lab-net/), it reads the
  hello, then completes the handshake normally with Node's TLS and answers
  one HTTP request with what that same browser sent. The hello is kept only
  for the connection it came on and never stored.
*/
'use strict';

const fs = require('node:fs');
const http = require('node:http');
const net = require('node:net');
const tls = require('node:tls');

/* ------------------------------------------------------------- the tables */

/** Cipher suites (IANA "TLS Cipher Suites"): the ones browsers send today. */
const CIPHER_SUITES = {
  0x1301: 'TLS_AES_128_GCM_SHA256',
  0x1302: 'TLS_AES_256_GCM_SHA384',
  0x1303: 'TLS_CHACHA20_POLY1305_SHA256',
  0x1304: 'TLS_AES_128_CCM_SHA256',
  0x1305: 'TLS_AES_128_CCM_8_SHA256',
  0xc02b: 'TLS_ECDHE_ECDSA_WITH_AES_128_GCM_SHA256',
  0xc02c: 'TLS_ECDHE_ECDSA_WITH_AES_256_GCM_SHA384',
  0xc02f: 'TLS_ECDHE_RSA_WITH_AES_128_GCM_SHA256',
  0xc030: 'TLS_ECDHE_RSA_WITH_AES_256_GCM_SHA384',
  0xcca8: 'TLS_ECDHE_RSA_WITH_CHACHA20_POLY1305_SHA256',
  0xcca9: 'TLS_ECDHE_ECDSA_WITH_CHACHA20_POLY1305_SHA256',
  0xc009: 'TLS_ECDHE_ECDSA_WITH_AES_128_CBC_SHA',
  0xc00a: 'TLS_ECDHE_ECDSA_WITH_AES_256_CBC_SHA',
  0xc013: 'TLS_ECDHE_RSA_WITH_AES_128_CBC_SHA',
  0xc014: 'TLS_ECDHE_RSA_WITH_AES_256_CBC_SHA',
  0xc023: 'TLS_ECDHE_ECDSA_WITH_AES_128_CBC_SHA256',
  0xc024: 'TLS_ECDHE_ECDSA_WITH_AES_256_CBC_SHA384',
  0xc027: 'TLS_ECDHE_RSA_WITH_AES_128_CBC_SHA256',
  0xc028: 'TLS_ECDHE_RSA_WITH_AES_256_CBC_SHA384',
  0x009c: 'TLS_RSA_WITH_AES_128_GCM_SHA256',
  0x009d: 'TLS_RSA_WITH_AES_256_GCM_SHA384',
  0x009e: 'TLS_DHE_RSA_WITH_AES_128_GCM_SHA256',
  0x009f: 'TLS_DHE_RSA_WITH_AES_256_GCM_SHA384',
  0x003c: 'TLS_RSA_WITH_AES_128_CBC_SHA256',
  0x003d: 'TLS_RSA_WITH_AES_256_CBC_SHA256',
  0x0033: 'TLS_DHE_RSA_WITH_AES_128_CBC_SHA',
  0x0039: 'TLS_DHE_RSA_WITH_AES_256_CBC_SHA',
  0x0067: 'TLS_DHE_RSA_WITH_AES_128_CBC_SHA256',
  0x006b: 'TLS_DHE_RSA_WITH_AES_256_CBC_SHA256',
  0xccaa: 'TLS_DHE_RSA_WITH_CHACHA20_POLY1305_SHA256',
  0xc09c: 'TLS_RSA_WITH_AES_128_CCM',
  0xc09d: 'TLS_RSA_WITH_AES_256_CCM',
  0xc09e: 'TLS_DHE_RSA_WITH_AES_128_CCM',
  0xc09f: 'TLS_DHE_RSA_WITH_AES_256_CCM',
  0xc0ac: 'TLS_ECDHE_ECDSA_WITH_AES_128_CCM',
  0xc0ad: 'TLS_ECDHE_ECDSA_WITH_AES_256_CCM',
  0x002f: 'TLS_RSA_WITH_AES_128_CBC_SHA',
  0x0035: 'TLS_RSA_WITH_AES_256_CBC_SHA',
  0x000a: 'TLS_RSA_WITH_3DES_EDE_CBC_SHA',
  0x00ff: 'TLS_EMPTY_RENEGOTIATION_INFO_SCSV',
  0x5600: 'TLS_FALLBACK_SCSV',
};

/** Key-exchange groups (IANA "TLS Supported Groups"). */
const GROUPS = {
  0x0017: 'secp256r1',
  0x0018: 'secp384r1',
  0x0019: 'secp521r1',
  0x001d: 'x25519',
  0x001e: 'x448',
  0x0100: 'ffdhe2048',
  0x0101: 'ffdhe3072',
  0x0102: 'ffdhe4096',
  0x0103: 'ffdhe6144',
  0x0104: 'ffdhe8192',
  0x0200: 'MLKEM512',
  0x0201: 'MLKEM768',
  0x0202: 'MLKEM1024',
  0x11eb: 'SecP256r1MLKEM768',
  0x11ec: 'X25519MLKEM768',
  0x11ed: 'SecP384r1MLKEM1024',
  0x6399: 'X25519Kyber768Draft00',
};

/** Extensions (IANA "TLS ExtensionType Values"). */
const EXTENSIONS = {
  0: 'server_name',
  1: 'max_fragment_length',
  5: 'status_request',
  10: 'supported_groups',
  11: 'ec_point_formats',
  13: 'signature_algorithms',
  14: 'use_srtp',
  15: 'heartbeat',
  16: 'application_layer_protocol_negotiation',
  17: 'status_request_v2',
  18: 'signed_certificate_timestamp',
  21: 'padding',
  22: 'encrypt_then_mac',
  23: 'extended_master_secret',
  27: 'compress_certificate',
  28: 'record_size_limit',
  34: 'delegated_credential',
  35: 'session_ticket',
  41: 'pre_shared_key',
  42: 'early_data',
  43: 'supported_versions',
  44: 'cookie',
  45: 'psk_key_exchange_modes',
  47: 'certificate_authorities',
  49: 'post_handshake_auth',
  50: 'signature_algorithms_cert',
  51: 'key_share',
  57: 'quic_transport_parameters',
  17513: 'application_settings_old',
  17613: 'application_settings',
  65037: 'encrypted_client_hello',
  65281: 'renegotiation_info',
};

/** Signature schemes (IANA "TLS SignatureScheme"). */
const SIGNATURE_SCHEMES = {
  0x0201: 'rsa_pkcs1_sha1',
  0x0203: 'ecdsa_sha1',
  0x0401: 'rsa_pkcs1_sha256',
  0x0403: 'ecdsa_secp256r1_sha256',
  0x0420: 'rsa_pkcs1_sha256_legacy',
  0x0501: 'rsa_pkcs1_sha384',
  0x0503: 'ecdsa_secp384r1_sha384',
  0x0601: 'rsa_pkcs1_sha512',
  0x0603: 'ecdsa_secp521r1_sha512',
  0x0804: 'rsa_pss_rsae_sha256',
  0x0805: 'rsa_pss_rsae_sha384',
  0x0806: 'rsa_pss_rsae_sha512',
  0x0807: 'ed25519',
  0x0808: 'ed448',
  0x0809: 'rsa_pss_pss_sha256',
  0x080a: 'rsa_pss_pss_sha384',
  0x080b: 'rsa_pss_pss_sha512',
  0x0904: 'mldsa44',
  0x0905: 'mldsa65',
  0x0906: 'mldsa87',
};

const VERSIONS = { 0x0300: 'SSL 3.0', 0x0301: 'TLS 1.0', 0x0302: 'TLS 1.1', 0x0303: 'TLS 1.2', 0x0304: 'TLS 1.3' };
const PSK_MODES = { 0: 'psk_ke', 1: 'psk_dhe_ke' };
const CERT_COMPRESSION = { 1: 'zlib', 2: 'brotli', 3: 'zstd' };

/** GREASE values (RFC 8701): 0x0a0a, 0x1a1a … 0xfafa, sent to keep servers tolerant of unknown values. */
const isGrease = (v) => (v & 0x0f0f) === 0x0a0a && v >> 8 === (v & 0xff);
const hex4 = (v) => '0x' + v.toString(16).padStart(4, '0');
const named = (table, v) => (isGrease(v) ? 'GREASE' : table[v] || `unknown (${hex4(v)})`);
const entry = (table, v) => ({ id: hex4(v), name: named(table, v), grease: isGrease(v) });

class HelloFormatError extends Error {
  constructor(message, at) {
    super(message);
    this.name = 'HelloFormatError';
    this.at = at;
  }
}

/* ------------------------------------------------------- reading records */

/** The largest hello we read: one full record plus room (RFC 8446 §5.1 caps a record at 2^14). */
const MAX_HELLO_BYTES = 32 * 1024;

/**
  Join the handshake bytes of the TLS records at the start of `buf` until one
  whole handshake message is there. Returns { body, records, consumed } or
  null when more bytes are needed. Throws HelloFormatError when the bytes are
  not a TLS handshake (for example plain HTTP sent to the TLS port).
*/
function readHandshake(buf) {
  const chunks = [];
  const records = [];
  let p = 0;
  let have = 0;
  let need = -1;
  for (;;) {
    if (p + 5 > buf.length) return null;
    const type = buf[p];
    const version = buf.readUInt16BE(p + 1);
    const len = buf.readUInt16BE(p + 3);
    if (type !== 22) throw new HelloFormatError(type === 0x47 || type === 0x50 ? 'this is plain HTTP, not TLS' : `the first record is not a handshake (type ${type})`, p);
    if (version >> 8 !== 3) throw new HelloFormatError(`not a TLS record version (${hex4(version)})`, p + 1);
    if (len === 0 || len > 16384 + 256) throw new HelloFormatError(`bad record length ${len}`, p + 3);
    if (p + 5 + len > buf.length) return null;
    records.push({ type, version: hex4(version), versionName: VERSIONS[version] || hex4(version), length: len, at: [p, p + 5 + len] });
    chunks.push(buf.subarray(p + 5, p + 5 + len));
    have += len;
    p += 5 + len;
    if (need < 0 && have >= 4) {
      const first = Buffer.concat(chunks);
      if (first[0] !== 1) throw new HelloFormatError(`the first handshake message is not a ClientHello (type ${first[0]})`, 5);
      need = 4 + first.readUIntBE(1, 3);
      if (need > MAX_HELLO_BYTES) throw new HelloFormatError('ClientHello is too large', 6);
    }
    if (need >= 0 && have >= need) return { body: Buffer.concat(chunks).subarray(0, need), records, consumed: p };
  }
}

/* -------------------------------------------------------------- the parser */

/**
  Parse a ClientHello from the first bytes of a TLS connection. Returns null
  when the bytes stop before the hello ends. Byte ranges (`at`) count from
  the start of the handshake message (after the 5-byte record header when
  the hello fits one record, which is how browsers send it).
*/
function parseClientHello(input) {
  const buf = Buffer.isBuffer(input) ? input : Buffer.from(input);
  const hs = readHandshake(buf);
  if (!hs) return null;
  const b = hs.body;
  const base = hs.records.length === 1 ? 5 : 0; // offsets in the connection's bytes when one record holds it
  const at = (s, e) => [base + s, base + e];
  const need = (p, n, what) => {
    if (p + n > b.length) throw new HelloFormatError(`${what} runs past the end of the ClientHello`, base + p);
  };
  let p = 4;
  need(p, 2 + 32 + 1, 'header');
  const legacyVersion = b.readUInt16BE(p);
  const fields = { legacy_version: at(p, p + 2) };
  p += 2;
  const random = b.subarray(p, p + 32).toString('hex');
  fields.random = at(p, p + 32);
  p += 32;
  const sidLen = b[p];
  need(p + 1, sidLen, 'session id');
  if (sidLen > 32) throw new HelloFormatError('session id longer than 32 bytes', base + p);
  fields.legacy_session_id = at(p, p + 1 + sidLen);
  const sessionIdLength = sidLen;
  p += 1 + sidLen;
  need(p, 2, 'cipher suites');
  const csLen = b.readUInt16BE(p);
  need(p + 2, csLen, 'cipher suites');
  if (csLen % 2) throw new HelloFormatError('cipher suites list has an odd length', base + p);
  const cipherSuites = [];
  for (let i = 0; i < csLen; i += 2) cipherSuites.push(entry(CIPHER_SUITES, b.readUInt16BE(p + 2 + i)));
  fields.cipher_suites = at(p, p + 2 + csLen);
  p += 2 + csLen;
  need(p, 1, 'compression methods');
  const cmLen = b[p];
  need(p + 1, cmLen, 'compression methods');
  const compression = [...b.subarray(p + 1, p + 1 + cmLen)];
  fields.legacy_compression_methods = at(p, p + 1 + cmLen);
  p += 1 + cmLen;

  const hello = {
    records: hs.records,
    length: b.length,
    legacyVersion: { id: hex4(legacyVersion), name: VERSIONS[legacyVersion] || hex4(legacyVersion) },
    random,
    sessionIdLength,
    cipherSuites,
    compression,
    extensions: [],
    serverName: null,
    alpn: [],
    supportedVersions: [],
    groups: [],
    keyShares: [],
    signatureAlgorithms: [],
    signatureAlgorithmsCert: [],
    pskModes: [],
    ecPointFormats: [],
    certCompression: [],
    ech: false,
    earlyData: false,
    preSharedKey: false,
    sessionTicket: false,
    paddingBytes: 0,
    recordSizeLimit: null,
    fields,
  };
  if (p === b.length) return hello; // a hello with no extensions (old clients)
  need(p, 2, 'extensions');
  const extLen = b.readUInt16BE(p);
  need(p + 2, extLen, 'extensions');
  fields.extensions = at(p, p + 2 + extLen);
  const end = p + 2 + extLen;
  p += 2;
  const seen = new Set();
  while (p < end) {
    need(p, 4, 'extension header');
    const type = b.readUInt16BE(p);
    const len = b.readUInt16BE(p + 2);
    need(p + 4, len, `extension ${type}`);
    const d = b.subarray(p + 4, p + 4 + len);
    // RFC 8446 §4.2: no extension type may appear twice (GREASE ones are distinct values)
    if (!isGrease(type) && seen.has(type)) throw new HelloFormatError(`extension ${named(EXTENSIONS, type)} appears twice`, base + p);
    seen.add(type);
    hello.extensions.push({ id: type, name: named(EXTENSIONS, type), length: len, grease: isGrease(type), at: at(p, p + 4 + len) });
    readExtension(hello, type, d, base + p + 4);
    p += 4 + len;
  }
  if (p !== end) throw new HelloFormatError('extensions overrun their length', base + p);
  return hello;
}

/** A list with a 1- or 2-byte length in front, of 2-byte values. */
function u16List(d, lenBytes, at) {
  if (d.length < lenBytes) throw new HelloFormatError('list is too short', at);
  const n = lenBytes === 1 ? d[0] : d.readUInt16BE(0);
  if (lenBytes + n > d.length || n % 2) throw new HelloFormatError('bad list length', at);
  const out = [];
  for (let i = 0; i < n; i += 2) out.push(d.readUInt16BE(lenBytes + i));
  return out;
}

function readExtension(h, type, d, at) {
  switch (type) {
    case 0: {
      // RFC 6066 §3: a list of names; only host_name (0) is defined
      if (d.length === 0) return; // a server's empty acknowledgement shape
      const listLen = d.readUInt16BE(0);
      let q = 2;
      while (q < 2 + listLen && q + 3 <= d.length) {
        const nt = d[q];
        const nl = d.readUInt16BE(q + 1);
        if (q + 3 + nl > d.length) throw new HelloFormatError('server name runs past its extension', at + q);
        if (nt === 0 && h.serverName === null) h.serverName = d.subarray(q + 3, q + 3 + nl).toString('ascii');
        q += 3 + nl;
      }
      return;
    }
    case 10:
      h.groups = u16List(d, 2, at).map((v) => entry(GROUPS, v));
      return;
    case 11:
      if (d.length) h.ecPointFormats = [...d.subarray(1, 1 + d[0])];
      return;
    case 13:
      h.signatureAlgorithms = u16List(d, 2, at).map((v) => entry(SIGNATURE_SCHEMES, v));
      return;
    case 50:
      h.signatureAlgorithmsCert = u16List(d, 2, at).map((v) => entry(SIGNATURE_SCHEMES, v));
      return;
    case 16: {
      // RFC 7301 §3.1: a list of protocol names, each with a 1-byte length
      const n = d.readUInt16BE(0);
      let q = 2;
      while (q < 2 + n) {
        const l = d[q];
        if (q + 1 + l > d.length) throw new HelloFormatError('ALPN name runs past its extension', at + q);
        h.alpn.push(d.subarray(q + 1, q + 1 + l).toString('latin1'));
        q += 1 + l;
      }
      return;
    }
    case 43:
      // RFC 8446 §4.2.1: in a ClientHello, a 1-byte length then versions
      h.supportedVersions = u16List(d, 1, at).map((v) => ({ id: hex4(v), name: isGrease(v) ? 'GREASE' : VERSIONS[v] || hex4(v), grease: isGrease(v) }));
      return;
    case 51: {
      // RFC 8446 §4.2.8: the key shares already computed, one per group
      const n = d.readUInt16BE(0);
      let q = 2;
      while (q < 2 + n) {
        if (q + 4 > d.length) throw new HelloFormatError('key share runs past its extension', at + q);
        const g = d.readUInt16BE(q);
        const l = d.readUInt16BE(q + 2);
        if (q + 4 + l > d.length) throw new HelloFormatError('key share runs past its extension', at + q);
        h.keyShares.push({ ...entry(GROUPS, g), length: l });
        q += 4 + l;
      }
      return;
    }
    case 45:
      if (d.length) h.pskModes = [...d.subarray(1, 1 + d[0])].map((m) => PSK_MODES[m] || `mode ${m}`);
      return;
    case 27:
      if (d.length) h.certCompression = u16List(d.subarray(0), 1, at).map((v) => CERT_COMPRESSION[v] || `algorithm ${v}`);
      return;
    case 28:
      if (d.length === 2) h.recordSizeLimit = d.readUInt16BE(0);
      return;
    case 21:
      h.paddingBytes = d.length;
      return;
    case 35:
      h.sessionTicket = true;
      return;
    case 41:
      h.preSharedKey = true;
      return;
    case 42:
      h.earlyData = true;
      return;
    case 65037:
      h.ech = true;
      return;
    default:
  }
}

/** A short summary of a hello, for the panel and logs. */
function summarize(h) {
  const real = (list) => list.filter((x) => !x.grease);
  return {
    serverName: h.serverName,
    alpn: h.alpn,
    versions: real(h.supportedVersions).map((v) => v.name),
    cipherSuites: real(h.cipherSuites).map((c) => c.name),
    groups: real(h.groups).map((g) => g.name),
    keyShares: real(h.keyShares).map((k) => `${k.name} (${k.length} bytes)`),
    extensions: h.extensions.length,
    grease: h.cipherSuites.some((c) => c.grease) || h.extensions.some((e) => e.grease),
    ech: h.ech,
    bytes: h.length,
  };
}

/* ---------------------------------------------------------------- the server */

/**
  The hello reader's server. Options:
    certFile, keyFile  the certificate for its name (Caddy's copy on the
                       server; re-read when the files change, so renewals apply)
    origins            pages allowed to read the answer (CORS)
    helloTimeoutMs     how long a connection may take to send its hello
    maxConnections
    onHello(raw, hello) tests only: the hello's bytes as they arrived
  Each connection: read the hello (nothing else), parse it, then hand the same
  bytes to Node's TLS to finish the handshake, and answer GET / with the hello.
*/
function createHelloServer(options = {}) {
  const origins = new Set(options.origins || []);
  const helloTimeoutMs = options.helloTimeoutMs ?? 5000;
  let ctx = null;
  let ctxStamp = '';
  let checked = 0;
  const context = () => {
    const now = Date.now();
    if (ctx && now - checked < 60000) return ctx;
    checked = now;
    let stamp = '';
    try {
      stamp = `${fs.statSync(options.certFile).mtimeMs}:${fs.statSync(options.keyFile).mtimeMs}`;
    } catch {
      if (ctx) return ctx;
      throw new Error('the hello reader has no certificate yet');
    }
    if (stamp !== ctxStamp || !ctx) {
      ctx = tls.createSecureContext({ cert: fs.readFileSync(options.certFile), key: fs.readFileSync(options.keyFile), minVersion: 'TLSv1.2' });
      ctxStamp = stamp;
    }
    return ctx;
  };

  const httpServer = http.createServer((req, res) => {
    const origin = req.headers.origin;
    if (origin && origins.has(origin)) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Vary', 'Origin');
    }
    res.setHeader('Timing-Allow-Origin', '*');
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Robots-Tag', 'noindex');
    // each look is a new connection, so each answer shows a hello just sent
    res.setHeader('Connection', 'close');
    if (req.method === 'OPTIONS') {
      res.setHeader('Access-Control-Allow-Methods', 'GET');
      return res.writeHead(204).end();
    }
    if (req.method !== 'GET' || (req.url !== '/' && !req.url.startsWith('/?'))) return res.writeHead(404, { 'Content-Type': 'text/plain' }).end('Only GET / answers here.');
    const s = req.socket;
    const cipher = s.getCipher ? s.getCipher() : null;
    const body = {
      hello: s.nxHello,
      summary: s.nxHello ? summarize(s.nxHello) : null,
      negotiated: { tlsVersion: s.getProtocol ? s.getProtocol() : null, cipher: cipher ? cipher.standardName || cipher.name : null, alpn: s.alpnProtocol || null },
      at: new Date().toISOString(),
    };
    const json = Buffer.from(JSON.stringify(body));
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Content-Length': json.length }).end(json);
  });
  httpServer.keepAliveTimeout = 1000;

  const server = net.createServer({ pauseOnConnect: false }, (socket) => {
    let got = Buffer.alloc(0);
    const timer = setTimeout(() => socket.destroy(), helloTimeoutMs);
    const onData = (chunk) => {
      got = Buffer.concat([got, chunk]);
      let hello;
      try {
        if (got.length > MAX_HELLO_BYTES) throw new HelloFormatError('too many bytes before a whole hello');
        hello = parseClientHello(got);
      } catch {
        clearTimeout(timer);
        return socket.destroy();
      }
      if (!hello) return; // wait for the rest
      clearTimeout(timer);
      socket.removeListener('data', onData);
      // tests and the capture script see the raw hello; the live server passes no onHello
      if (options.onHello) options.onHello(got.subarray(0, hello.records[hello.records.length - 1].at[1]), hello);
      socket.pause();
      // give the bytes back, then let TLS read them as if nothing had looked
      socket.unshift(got);
      let secureContext;
      try {
        secureContext = context();
      } catch {
        return socket.destroy();
      }
      const tlsSocket = new tls.TLSSocket(socket, { isServer: true, secureContext, ALPNProtocols: ['http/1.1'] });
      tlsSocket.nxHello = hello;
      tlsSocket.setTimeout(15000, () => tlsSocket.destroy());
      tlsSocket.on('error', () => tlsSocket.destroy());
      httpServer.emit('connection', tlsSocket);
    };
    socket.on('data', onData);
    socket.on('error', () => socket.destroy());
  });
  if (options.maxConnections) server.maxConnections = options.maxConnections;
  server.on('close', () => httpServer.close());
  return server;
}

module.exports = {
  parseClientHello,
  readHandshake,
  summarize,
  createHelloServer,
  isGrease,
  HelloFormatError,
  CIPHER_SUITES,
  GROUPS,
  EXTENSIONS,
  SIGNATURE_SCHEMES,
  VERSIONS,
  MAX_HELLO_BYTES,
};
