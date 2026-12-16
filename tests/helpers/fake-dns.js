'use strict';
/*
  A small DNS world for the live-probe tests (phase P29): name servers at
  made-up public addresses, each serving its zones, answering in real wire
  format built here (RFC 1035 §4, with name compression, so the parser meets
  pointers as it does on the internet). The resolver reaches them through a
  fake transport, so no packet leaves the machine.
*/
const dnsm = require('../../src/engineering/dns-message');

/** Encode records into a response with name compression. */
function buildResponse({ id, question, flags = {}, rcode = 0, answers = [], authority = [], additional = [], opt = null }) {
  const parts = [];
  let size = 0;
  const offsets = new Map(); // lowercased name suffix → offset
  const push = (b) => {
    parts.push(b);
    size += b.length;
  };
  const writeName = (name) => {
    const labels = dnsm.nameLabels(name);
    for (let i = 0; i < labels.length; i++) {
      const key = labels.slice(i).map((l) => l.toString('latin1').toLowerCase()).join('.');
      if (offsets.has(key)) {
        const p = Buffer.alloc(2);
        p.writeUInt16BE(0xc000 | offsets.get(key), 0);
        push(p);
        return;
      }
      if (size < 0x3fff) offsets.set(key, size);
      push(Buffer.from([labels[i].length]));
      push(labels[i]);
    }
    push(Buffer.from([0]));
  };
  const h = Buffer.alloc(12);
  h.writeUInt16BE(id, 0);
  let f = 0x8000;
  if (flags.aa) f |= 0x0400;
  if (flags.tc) f |= 0x0200;
  if (flags.rd) f |= 0x0100;
  f |= rcode & 0xf;
  h.writeUInt16BE(f, 2);
  h.writeUInt16BE(question ? 1 : 0, 4);
  h.writeUInt16BE(answers.length, 6);
  h.writeUInt16BE(authority.length, 8);
  h.writeUInt16BE(additional.length + (opt ? 1 : 0), 10);
  push(h);
  if (question) {
    writeName(question.name);
    const q = Buffer.alloc(4);
    q.writeUInt16BE(dnsm.typeNumber(question.type), 0);
    q.writeUInt16BE(1, 2);
    push(q);
  }
  const writeRecord = (r) => {
    writeName(r.name);
    const head = Buffer.alloc(10);
    head.writeUInt16BE(dnsm.typeNumber(r.type), 0);
    head.writeUInt16BE(1, 2);
    head.writeUInt32BE(r.ttl ?? 3600, 4);
    push(head);
    const lenAt = parts.length - 1;
    const before = size;
    switch (r.type) {
      case 'A':
        push(Buffer.from(r.data.split('.').map(Number)));
        break;
      case 'AAAA': {
        const b = Buffer.alloc(16);
        const full = r.data.includes('::') ? expand6(r.data) : r.data.split(':');
        full.forEach((w, i) => b.writeUInt16BE(parseInt(w, 16), i * 2));
        push(b);
        break;
      }
      case 'NS':
      case 'CNAME':
        writeName(r.data);
        break;
      case 'SOA': {
        writeName(r.data.mname);
        writeName(r.data.rname);
        const n = Buffer.alloc(20);
        [r.data.serial, 7200, 3600, 1209600, 300].forEach((v, i) => n.writeUInt32BE(v, i * 4));
        push(n);
        break;
      }
      case 'TXT':
        for (const s of r.data) push(Buffer.concat([Buffer.from([s.length]), Buffer.from(s, 'latin1')]));
        break;
      default:
        throw new Error(`fake-dns cannot write ${r.type}`);
    }
    parts[lenAt].writeUInt16BE(size - before, 8);
  };
  for (const r of [...answers, ...authority, ...additional]) writeRecord(r);
  if (opt) {
    const o = Buffer.alloc(11);
    o.writeUInt16BE(41, 1);
    o.writeUInt16BE(opt.udpSize || 1232, 3);
    push(o);
  }
  return Buffer.concat(parts);
}

function expand6(s) {
  const [a, b] = s.split('::');
  const left = a ? a.split(':') : [];
  const right = b ? b.split(':') : [];
  return [...left, ...Array(8 - left.length - right.length).fill('0'), ...right];
}

/**
  A world: { servers: { ip: { name, zones: { zone: [records] } } } }.
  A server answers from the deepest zone it serves that holds the name:
  records of the name → answer (aa); a delegation below → referral with glue;
  no name → NXDOMAIN (aa); name without that type → NODATA (aa, SOA).
  Behaviours per ip: { timeout: true }, { truncateUdp: true }, { rcode: 2 }.
*/
function fakeWorld(world) {
  const log = [];
  const answer = (ip, msg, proto) => {
    const q = dnsm.parseMessage(msg);
    const question = q.questions[0];
    const srv = world.servers[ip];
    log.push({ ip, proto, name: question.name, type: question.type });
    if (!srv) return null;
    if (srv.timeout) return null;
    if (srv.rcode) return buildResponse({ id: q.id, question, rcode: srv.rcode });
    if (srv.truncateUdp && proto === 'udp') return buildResponse({ id: q.id, question, flags: { tc: true } });
    const zones = Object.keys(srv.zones).filter((z) => dnsm.inZone(question.name, z)).sort((a, b) => b.length - a.length);
    if (!zones.length) return buildResponse({ id: q.id, question, rcode: 5 });
    const zone = zones[0];
    const recs = srv.zones[zone];
    // a delegation below the zone that covers the name
    const cut = recs
      .filter((r) => r.type === 'NS' && !dnsm.sameName(r.name, zone) && dnsm.inZone(question.name, r.name))
      .sort((a, b) => b.name.length - a.name.length)[0];
    if (cut) {
      const ns = recs.filter((r) => r.type === 'NS' && dnsm.sameName(r.name, cut.name));
      const glue = recs.filter((r) => (r.type === 'A' || r.type === 'AAAA') && ns.some((n) => dnsm.sameName(n.data, r.name)));
      return buildResponse({ id: q.id, question, authority: ns, additional: glue, opt: { udpSize: 1232 } });
    }
    const own = recs.filter((r) => dnsm.sameName(r.name, question.name));
    const soa = recs.filter((r) => r.type === 'SOA');
    if (!own.length) return buildResponse({ id: q.id, question, flags: { aa: true }, rcode: 3, authority: soa });
    const match = own.filter((r) => r.type === question.type);
    if (match.length) return buildResponse({ id: q.id, question, flags: { aa: true }, answers: match });
    const cname = own.filter((r) => r.type === 'CNAME');
    if (cname.length) {
      // also the target's records when this server has them (as real servers do)
      const more = recs.filter((r) => dnsm.sameName(r.name, cname[0].data) && r.type === question.type);
      return buildResponse({ id: q.id, question, flags: { aa: true }, answers: [...cname, ...more] });
    }
    return buildResponse({ id: q.id, question, flags: { aa: true }, authority: soa });
  };
  const transport = {
    udp: async (ip, port, msg) => {
      const r = answer(ip, msg, 'udp');
      if (!r) throw Object.assign(new Error('timeout'), { code: 'timeout' });
      return r;
    },
    tcp: async (ip, port, msg) => {
      const r = answer(ip, msg, 'tcp');
      if (!r) throw Object.assign(new Error('timeout'), { code: 'timeout' });
      return r;
    },
  };
  return { transport, log };
}

module.exports = { buildResponse, fakeWorld };
