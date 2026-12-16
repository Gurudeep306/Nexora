/*
  Our own DNS message parser and builder (phase P29, docs/engineering/ENGINES.md §4).

  The live DNS probe shows learners every real question and answer of an
  iterative lookup, field by field, so we read the messages ourselves rather
  than through a library: the format is RFC 1035 §4 (header, question,
  answer, authority and additional sections; names with compression
  pointers), with the record types a lookup meets (A, AAAA, NS, CNAME, SOA,
  MX, TXT, PTR, SRV, DS, DNSKEY, RRSIG, NSEC, NSEC3, CAA, HTTPS/SVCB) and the
  EDNS(0) OPT pseudo-record (RFC 6891). Any other type is kept as its bytes.

  Every field carries its byte range (`at: [start, end)`), so the Wire view
  can light the bytes a field came from. Parsing never throws on hostile
  input past a clear error: names are bounded, pointers must point backwards
  and may not loop, and every read is checked against the message's length.
*/
'use strict';

const { domainToASCII } = require('node:url');
const net = require('node:net');

/** Record types by number (IANA "Resource Record (RR) TYPEs"). */
const TYPES = {
  1: 'A', 2: 'NS', 5: 'CNAME', 6: 'SOA', 12: 'PTR', 13: 'HINFO', 15: 'MX', 16: 'TXT', 28: 'AAAA', 33: 'SRV',
  35: 'NAPTR', 39: 'DNAME', 41: 'OPT', 43: 'DS', 46: 'RRSIG', 47: 'NSEC', 48: 'DNSKEY', 50: 'NSEC3', 51: 'NSEC3PARAM',
  52: 'TLSA', 59: 'CDS', 60: 'CDNSKEY', 64: 'SVCB', 65: 'HTTPS', 99: 'SPF', 252: 'AXFR', 255: 'ANY', 257: 'CAA',
};
const TYPE_NUMBER = Object.fromEntries(Object.entries(TYPES).map(([n, s]) => [s, Number(n)]));
const CLASSES = { 1: 'IN', 3: 'CH', 4: 'HS', 254: 'NONE', 255: 'ANY' };
const RCODES = { 0: 'NOERROR', 1: 'FORMERR', 2: 'SERVFAIL', 3: 'NXDOMAIN', 4: 'NOTIMP', 5: 'REFUSED', 6: 'YXDOMAIN', 7: 'YXRRSET', 8: 'NXRRSET', 9: 'NOTAUTH', 10: 'NOTZONE', 16: 'BADVERS' };
const OPCODES = { 0: 'QUERY', 1: 'IQUERY', 2: 'STATUS', 4: 'NOTIFY', 5: 'UPDATE' };
/** The types a learner may ask for. */
const ASKABLE = ['A', 'AAAA', 'NS', 'CNAME', 'MX', 'TXT', 'SOA', 'CAA', 'HTTPS'];

const MAX_NAME = 255; // octets on the wire, RFC 1035 §3.1
const MAX_POINTERS = 64;

class DnsFormatError extends Error {
  constructor(message, at) {
    super(message);
    this.name = 'DnsFormatError';
    this.at = at;
  }
}

const typeName = (n) => TYPES[n] || `TYPE${n}`;
const className = (n) => CLASSES[n] || `CLASS${n}`;
const rcodeName = (n) => RCODES[n] || `RCODE${n}`;
function typeNumber(t) {
  if (typeof t === 'number') return t;
  const s = String(t).toUpperCase();
  if (TYPE_NUMBER[s]) return TYPE_NUMBER[s];
  const m = /^TYPE(\d{1,5})$/.exec(s);
  if (m && Number(m[1]) < 65536) return Number(m[1]);
  throw new Error(`unknown record type ${t}`);
}

/* ------------------------------------------------------------------ names */

/** One label as text: printable ASCII as is, dots and backslashes escaped, anything else as \DDD (RFC 4343 §2.1). */
function labelText(bytes) {
  let s = '';
  for (const b of bytes) {
    if (b === 0x2e || b === 0x5c) s += '\\' + String.fromCharCode(b);
    else if (b > 0x20 && b < 0x7f) s += String.fromCharCode(b);
    else s += '\\' + String(b).padStart(3, '0');
  }
  return s;
}

/**
  Read a name at `off`. Returns { name, end } where `end` is the offset just
  after the name as written at `off` (a pointer ends the name there).
  The root is ".", every other name is written without the trailing dot.
*/
function readName(buf, off) {
  const labels = [];
  let pos = off;
  let end = -1;
  let jumps = 0;
  let octets = 1;
  for (;;) {
    if (pos >= buf.length) throw new DnsFormatError('name runs past the end of the message', pos);
    const len = buf[pos];
    if ((len & 0xc0) === 0xc0) {
      if (pos + 1 >= buf.length) throw new DnsFormatError('name pointer runs past the end of the message', pos);
      const target = ((len & 0x3f) << 8) | buf[pos + 1];
      if (end < 0) end = pos + 2;
      // a pointer must point to an earlier place; this also rules out loops
      if (target >= pos) throw new DnsFormatError('name pointer does not point backwards', pos);
      if (++jumps > MAX_POINTERS) throw new DnsFormatError('too many name pointers', pos);
      pos = target;
      continue;
    }
    if ((len & 0xc0) !== 0) throw new DnsFormatError(`unsupported label type 0x${len.toString(16)}`, pos);
    if (len === 0) {
      if (end < 0) end = pos + 1;
      break;
    }
    if (pos + 1 + len > buf.length) throw new DnsFormatError('label runs past the end of the message', pos);
    octets += len + 1;
    if (octets > MAX_NAME) throw new DnsFormatError('name is longer than 255 octets', off);
    labels.push(labelText(buf.subarray(pos + 1, pos + 1 + len)));
    pos += 1 + len;
  }
  return { name: labels.length ? labels.join('.') : '.', end };
}

/** Split presentation text into label byte strings ("example.com." → [example, com]). */
function nameLabels(name) {
  const s = String(name);
  if (s === '.' || s === '') return [];
  const labels = [];
  let cur = [];
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (c === '\\') {
      const d = /^\d{3}/.exec(s.slice(i + 1));
      if (d) {
        cur.push(Number(d[0]) & 0xff);
        i += 3;
      } else if (i + 1 < s.length) {
        cur.push(s.charCodeAt(++i) & 0xff);
      }
    } else if (c === '.') {
      if (i === s.length - 1) break; // the trailing dot
      labels.push(Buffer.from(cur));
      cur = [];
    } else cur.push(s.charCodeAt(i) & 0xff);
  }
  labels.push(Buffer.from(cur));
  for (const l of labels) {
    if (l.length === 0) throw new Error(`empty label in ${name}`);
    if (l.length > 63) throw new Error(`label longer than 63 octets in ${name}`);
  }
  if (labels.reduce((n, l) => n + l.length + 1, 1) > MAX_NAME) throw new Error(`name longer than 255 octets: ${name}`);
  return labels;
}

/** A name in wire form, uncompressed. */
function encodeName(name) {
  const parts = [];
  for (const l of nameLabels(name)) parts.push(Buffer.from([l.length]), l);
  parts.push(Buffer.from([0]));
  return Buffer.concat(parts);
}

/** Names compare case-insensitively (RFC 4343). */
const sameName = (a, b) => String(a).replace(/\.$/, '').toLowerCase() === String(b).replace(/\.$/, '').toLowerCase();

/** True when `name` is `zone` or inside it. */
function inZone(name, zone) {
  const n = String(name).replace(/\.$/, '').toLowerCase();
  const z = String(zone).replace(/\.$/, '').toLowerCase();
  if (z === '' || z === '.') return true;
  return n === z || n.endsWith('.' + z);
}

/* --------------------------------------------------------------- builder */

/**
  Build a query: one question, no answers. Options:
  id (0–65535), name, type ('A' or a number), rd (recursion desired, false
  for an iterative resolver), edns (UDP payload size to advertise, 0 for no
  OPT record), dnssecOk.
*/
function buildQuery({ id, name, type = 'A', klass = 1, rd = false, edns = 1232, dnssecOk = false } = {}) {
  if (!Number.isInteger(id) || id < 0 || id > 0xffff) throw new Error('id must be 0–65535');
  const header = Buffer.alloc(12);
  header.writeUInt16BE(id, 0);
  header.writeUInt16BE(rd ? 0x0100 : 0, 2);
  header.writeUInt16BE(1, 4); // QDCOUNT
  header.writeUInt16BE(edns ? 1 : 0, 10); // ARCOUNT
  const q = Buffer.alloc(4);
  q.writeUInt16BE(typeNumber(type), 0);
  q.writeUInt16BE(klass, 2);
  const parts = [header, encodeName(name), q];
  if (edns) {
    const opt = Buffer.alloc(11);
    opt[0] = 0; // root name
    opt.writeUInt16BE(41, 1);
    opt.writeUInt16BE(edns, 3); // the class field carries the UDP payload size
    opt.writeUInt32BE(dnssecOk ? 0x8000 : 0, 5); // extended rcode 0, version 0, DO bit
    opt.writeUInt16BE(0, 9); // no options
    parts.push(opt);
  }
  return Buffer.concat(parts);
}

/** Prefix a message with its two-byte length, for DNS over TCP (RFC 1035 §4.2.2). */
function frameTcp(msg) {
  const len = Buffer.alloc(2);
  len.writeUInt16BE(msg.length, 0);
  return Buffer.concat([len, msg]);
}

/* ---------------------------------------------------------------- parser */

const hex = (b) => Buffer.from(b).toString('hex');
const b64 = (b) => Buffer.from(b).toString('base64');

function ipv6Text(b) {
  const words = [];
  for (let i = 0; i < 16; i += 2) words.push(((b[i] << 8) | b[i + 1]).toString(16));
  // let Node's own formatter compress it the standard way (RFC 5952)
  const full = words.join(':');
  return net.isIPv6(full) ? new URL(`http://[${full}]/`).hostname.slice(1, -1) : full;
}

/** Character strings: a length byte, then that many bytes (RFC 1035 §3.3). */
function readStrings(buf, start, end) {
  const out = [];
  let p = start;
  while (p < end) {
    const len = buf[p];
    if (p + 1 + len > end) throw new DnsFormatError('character string runs past its record', p);
    out.push(buf.subarray(p + 1, p + 1 + len).toString('latin1'));
    p += 1 + len;
  }
  return out;
}

/** The types an NSEC or NSEC3 record lists (RFC 4034 §4.1.2). */
function readTypeBitmaps(buf, start, end) {
  const types = [];
  let p = start;
  while (p + 2 <= end) {
    const win = buf[p];
    const len = buf[p + 1];
    if (len < 1 || len > 32 || p + 2 + len > end) throw new DnsFormatError('bad type bitmap', p);
    for (let i = 0; i < len; i++)
      for (let bit = 0; bit < 8; bit++) if (buf[p + 2 + i] & (0x80 >> bit)) types.push(typeName(win * 256 + i * 8 + bit));
    p += 2 + len;
  }
  return types;
}

const SVC_KEYS = { 0: 'mandatory', 1: 'alpn', 2: 'no-default-alpn', 3: 'port', 4: 'ipv4hint', 5: 'ech', 6: 'ipv6hint' };

/** The fields of one record's data, by type. `start`/`end` bound the RDATA. */
function readData(buf, type, start, end) {
  const len = end - start;
  const need = (n) => {
    if (len < n) throw new DnsFormatError(`${typeName(type)} data is too short`, start);
  };
  switch (typeName(type)) {
    case 'A':
      if (len !== 4) throw new DnsFormatError('A data is not 4 bytes', start);
      return { address: [...buf.subarray(start, end)].join('.') };
    case 'AAAA':
      if (len !== 16) throw new DnsFormatError('AAAA data is not 16 bytes', start);
      return { address: ipv6Text(buf.subarray(start, end)) };
    case 'NS':
    case 'CNAME':
    case 'PTR':
    case 'DNAME':
      return { target: readName(buf, start).name };
    case 'MX':
      need(3);
      return { preference: buf.readUInt16BE(start), exchange: readName(buf, start + 2).name };
    case 'SRV':
      need(7);
      return { priority: buf.readUInt16BE(start), weight: buf.readUInt16BE(start + 2), port: buf.readUInt16BE(start + 4), target: readName(buf, start + 6).name };
    case 'SOA': {
      const mname = readName(buf, start);
      const rname = readName(buf, mname.end);
      if (rname.end + 20 > end) throw new DnsFormatError('SOA data is too short', start);
      const n = (i) => buf.readUInt32BE(rname.end + i * 4);
      return { mname: mname.name, rname: rname.name, serial: n(0), refresh: n(1), retry: n(2), expire: n(3), minimum: n(4) };
    }
    case 'TXT':
    case 'SPF':
    case 'HINFO':
      return { strings: readStrings(buf, start, end) };
    case 'DS':
    case 'CDS':
      need(4);
      return { keyTag: buf.readUInt16BE(start), algorithm: buf[start + 2], digestType: buf[start + 3], digest: hex(buf.subarray(start + 4, end)) };
    case 'DNSKEY':
    case 'CDNSKEY': {
      need(4);
      const flags = buf.readUInt16BE(start);
      return { flags, zoneKey: !!(flags & 0x0100), secureEntryPoint: !!(flags & 0x0001), protocol: buf[start + 2], algorithm: buf[start + 3], keyBytes: len - 4 };
    }
    case 'RRSIG': {
      need(18);
      const signer = readName(buf, start + 18);
      return {
        typeCovered: typeName(buf.readUInt16BE(start)),
        algorithm: buf[start + 2],
        labels: buf[start + 3],
        originalTtl: buf.readUInt32BE(start + 4),
        expiration: buf.readUInt32BE(start + 8),
        inception: buf.readUInt32BE(start + 12),
        keyTag: buf.readUInt16BE(start + 16),
        signer: signer.name,
        signatureBytes: end - signer.end,
      };
    }
    case 'NSEC': {
      const next = readName(buf, start);
      return { next: next.name, types: readTypeBitmaps(buf, next.end, end) };
    }
    case 'NSEC3': {
      need(5);
      const saltLen = buf[start + 4];
      const hashAt = start + 5 + saltLen;
      if (hashAt + 1 > end) throw new DnsFormatError('NSEC3 data is too short', start);
      const hashLen = buf[hashAt];
      if (hashAt + 1 + hashLen > end) throw new DnsFormatError('NSEC3 hash runs past its record', hashAt);
      return {
        hashAlgorithm: buf[start],
        optOut: !!(buf[start + 1] & 1),
        iterations: buf.readUInt16BE(start + 2),
        salt: hex(buf.subarray(start + 5, hashAt)),
        nextHashed: hex(buf.subarray(hashAt + 1, hashAt + 1 + hashLen)),
        types: readTypeBitmaps(buf, hashAt + 1 + hashLen, end),
      };
    }
    case 'CAA': {
      need(2);
      const tagLen = buf[start + 1];
      if (start + 2 + tagLen > end) throw new DnsFormatError('CAA tag runs past its record', start);
      return { flags: buf[start], tag: buf.subarray(start + 2, start + 2 + tagLen).toString('latin1'), value: buf.subarray(start + 2 + tagLen, end).toString('latin1') };
    }
    case 'SVCB':
    case 'HTTPS': {
      need(3);
      const target = readName(buf, start + 2);
      const params = [];
      let p = target.end;
      while (p + 4 <= end) {
        const key = buf.readUInt16BE(p);
        const vlen = buf.readUInt16BE(p + 2);
        if (p + 4 + vlen > end) throw new DnsFormatError('SvcParam runs past its record', p);
        const v = buf.subarray(p + 4, p + 4 + vlen);
        const name = SVC_KEYS[key] || `key${key}`;
        let value;
        if (name === 'alpn') value = readStrings(v, 0, v.length);
        else if (name === 'port' && vlen === 2) value = v.readUInt16BE(0);
        else if (name === 'ipv4hint') value = Array.from({ length: vlen / 4 }, (_, i) => [...v.subarray(i * 4, i * 4 + 4)].join('.'));
        else if (name === 'ipv6hint') value = Array.from({ length: vlen / 16 }, (_, i) => ipv6Text(v.subarray(i * 16, i * 16 + 16)));
        else if (name === 'no-default-alpn') value = true;
        else value = hex(v);
        params.push({ key: name, value });
        p += 4 + vlen;
      }
      return { priority: buf.readUInt16BE(start), target: target.name, params };
    }
    default:
      return { bytes: hex(buf.subarray(start, end)) };
  }
}

const EDNS_OPTIONS = { 3: 'NSID', 8: 'CLIENT-SUBNET', 10: 'COOKIE', 11: 'TCP-KEEPALIVE', 12: 'PADDING', 15: 'EDE' };

/** An OPT pseudo-record as EDNS facts (RFC 6891 §6.1.3). */
function readOpt(buf, klass, ttl, start, end) {
  const options = [];
  let p = start;
  while (p + 4 <= end) {
    const code = buf.readUInt16BE(p);
    const len = buf.readUInt16BE(p + 2);
    if (p + 4 + len > end) throw new DnsFormatError('EDNS option runs past its record', p);
    const v = buf.subarray(p + 4, p + 4 + len);
    const o = { code, name: EDNS_OPTIONS[code] || `OPTION${code}`, length: len };
    // Extended DNS Errors (RFC 8914): an info code and optional text
    if (code === 15 && len >= 2) Object.assign(o, { infoCode: v.readUInt16BE(0), text: v.subarray(2).toString('utf8') });
    options.push(o);
    p += 4 + len;
  }
  return { udpSize: klass, extendedRcode: (ttl >>> 24) & 0xff, version: (ttl >>> 16) & 0xff, dnssecOk: !!(ttl & 0x8000), options };
}

/**
  Parse one DNS message. Returns
  { id, flags: { qr, opcode, aa, tc, rd, ra, ad, cd }, rcode, counts,
    questions: [{ name, type, class, at }],
    answers, authority, additional: [{ name, type, class, ttl, data, at, dataAt }],
    edns?: { udpSize, version, dnssecOk, extendedRcode, options },
    fields: { id: [0,2], flags: [2,4], qdcount… } }
  rcode includes EDNS's extended bits. Throws DnsFormatError on a malformed message.
*/
function parseMessage(input) {
  const buf = Buffer.isBuffer(input) ? input : Buffer.from(input);
  if (buf.length < 12) throw new DnsFormatError('message is shorter than its 12-byte header', 0);
  const id = buf.readUInt16BE(0);
  const f = buf.readUInt16BE(2);
  const flags = {
    qr: !!(f & 0x8000),
    opcode: OPCODES[(f >> 11) & 0xf] || `OPCODE${(f >> 11) & 0xf}`,
    aa: !!(f & 0x0400),
    tc: !!(f & 0x0200),
    rd: !!(f & 0x0100),
    ra: !!(f & 0x0080),
    ad: !!(f & 0x0020),
    cd: !!(f & 0x0010),
  };
  const counts = { qd: buf.readUInt16BE(4), an: buf.readUInt16BE(6), ns: buf.readUInt16BE(8), ar: buf.readUInt16BE(10) };
  let pos = 12;
  const questions = [];
  for (let i = 0; i < counts.qd; i++) {
    const start = pos;
    const n = readName(buf, pos);
    if (n.end + 4 > buf.length) throw new DnsFormatError('question runs past the end of the message', pos);
    questions.push({ name: n.name, type: typeName(buf.readUInt16BE(n.end)), class: className(buf.readUInt16BE(n.end + 2)), at: [start, n.end + 4] });
    pos = n.end + 4;
  }
  let edns;
  const section = (count) => {
    const out = [];
    for (let i = 0; i < count; i++) {
      const start = pos;
      const n = readName(buf, pos);
      if (n.end + 10 > buf.length) throw new DnsFormatError('record runs past the end of the message', pos);
      const type = buf.readUInt16BE(n.end);
      const klass = buf.readUInt16BE(n.end + 2);
      const ttl = buf.readUInt32BE(n.end + 4);
      const rdlen = buf.readUInt16BE(n.end + 8);
      const ds = n.end + 10;
      const de = ds + rdlen;
      if (de > buf.length) throw new DnsFormatError('record data runs past the end of the message', ds);
      if (type === 41) {
        if (edns) throw new DnsFormatError('more than one OPT record', start);
        edns = readOpt(buf, klass, ttl, ds, de);
        edns.at = [start, de];
      } else {
        out.push({ name: n.name, type: typeName(type), class: className(klass), ttl, data: readData(buf, type, ds, de), at: [start, de], dataAt: [ds, de] });
      }
      pos = de;
    }
    return out;
  };
  const answers = section(counts.an);
  const authority = section(counts.ns);
  const additional = section(counts.ar);
  const rcodeNum = (f & 0xf) | ((edns ? edns.extendedRcode : 0) << 4);
  const msg = {
    id,
    flags,
    rcode: rcodeName(rcodeNum),
    counts,
    questions,
    answers,
    authority,
    additional,
    size: buf.length,
    fields: { id: [0, 2], flags: [2, 4], qdcount: [4, 6], ancount: [6, 8], nscount: [8, 10], arcount: [10, 12] },
  };
  if (edns) msg.edns = edns;
  if (pos !== buf.length) msg.trailing = buf.length - pos;
  return msg;
}

/* ---------------------------------------------------- names learners type */

/**
  Check a name a learner typed and return it in ASCII (IDNs become their
  xn-- form), without the trailing dot. Throws an Error with a plain message
  for anything that is not a public domain name: addresses, single labels,
  names reserved for local networks (RFC 6761, RFC 6762, RFC 8375, ICANN's
  .internal), and anything longer than DNS allows.
*/
function validateName(input) {
  let s = String(input == null ? '' : input).trim();
  if (!s) throw new Error('Type a domain name, for example nexoraguru.in.');
  if (s.length > 300) throw new Error('That name is too long to be a domain name.');
  // a pasted address: keep only its host
  if (/^[a-z][a-z0-9+.-]*:\/\//i.test(s)) {
    try {
      s = new URL(s).hostname;
    } catch {
      throw new Error('That is not a web address or a domain name.');
    }
  }
  s = s.replace(/\.$/, '');
  if (net.isIP(s) || /^\[.*\]$/.test(s)) throw new Error('That is an IP address. Type a domain name instead.');
  const ascii = domainToASCII(s);
  if (!ascii) throw new Error('That is not a valid domain name.');
  const labels = ascii.split('.');
  const local = labels[labels.length - 1];
  if (['localhost', 'local', 'internal', 'test', 'invalid', 'example', 'onion', 'home', 'lan', 'corp', 'intranet', 'private'].includes(local) || ascii.endsWith('.home.arpa'))
    throw new Error('Names like that only work inside a private network, so the public DNS has no answer for them.');
  if (labels.length < 2) throw new Error('Type a full domain name with a dot, for example example.com.');
  for (const l of labels) {
    if (!l || l.length > 63 || !/^[a-z0-9_]([a-z0-9-_]*[a-z0-9_])?$/.test(l)) throw new Error('That is not a valid domain name.');
  }
  if (ascii.length > 253) throw new Error('That name is too long to be a domain name.');
  if (/^\d+$/.test(local)) throw new Error('That is not a valid domain name.');
  return ascii;
}

module.exports = {
  TYPES,
  CLASSES,
  RCODES,
  ASKABLE,
  DnsFormatError,
  typeName,
  typeNumber,
  rcodeName,
  readName,
  encodeName,
  nameLabels,
  sameName,
  inZone,
  buildQuery,
  frameTcp,
  parseMessage,
  validateName,
  hex,
  b64,
};
