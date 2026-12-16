'use strict';
/*
  The TLS hello reader (phase P29; src/engineering/tls-hello.js, ENGINES.md
  §4): real browsers' hellos (captured by scripts/engineering/hello-browsers.mjs,
  which CI also runs live in Chromium, Firefox and WebKit) parsed field by
  field; hostile bytes refused; and the reader's server reading a hello, then
  completing the handshake and answering with it, for Node's own TLS client.
*/
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const net = require('node:net');
const os = require('node:os');
const path = require('node:path');
const tls = require('node:tls');
const { freePort } = require('./helpers/free-port');
const { parseClientHello, createHelloServer, isGrease, HelloFormatError, summarize } = require('../src/engineering/tls-hello');

const FIXTURE = path.join(__dirname, 'fixtures/engineering/net/hellos.json');
const loadScript = () => import(path.join(__dirname, '..', 'scripts/engineering/hello-browsers.mjs'));

test('real browsers’ hellos, captured from the browsers themselves, parse field by field', async () => {
  const { checkHello } = await loadScript();
  const { browsers } = JSON.parse(fs.readFileSync(FIXTURE, 'utf8'));
  // Chromium is captured on any machine; Firefox and WebKit join from CI's capture
  for (const b of ['chromium', 'firefox', 'webkit']) assert.ok(browsers[b], `a ${b} hello is captured`);
  for (const [name, b] of Object.entries(browsers)) {
    const raw = Buffer.from(b.hex, 'hex');
    const h = parseClientHello(raw);
    assert.ok(h, `${name}: a whole hello`);
    assert.deepEqual(checkHello(name, h), [], name);
    // the record header says how long the hello is, and the parse used all of it
    assert.equal(h.records.at(-1).at[1], raw.length, `${name}: every byte read`);
    // the server name sits at the bytes its range names
    const sni = h.extensions.find((e) => e.name === 'server_name');
    if (sni) assert.ok(raw.subarray(...sni.at).toString('latin1').includes('localhost'), `${name}: SNI bytes`);
    // field ranges lie inside the message
    for (const [field, [s, e]] of Object.entries(h.fields)) assert.ok(s >= 5 && e <= raw.length && s < e, `${name}: ${field}`);
    // a hello cut anywhere short is "not yet", never a wrong answer
    for (const cut of [0, 3, 5, 6, 40, raw.length - 1]) assert.equal(parseClientHello(raw.subarray(0, cut)), null, `${name}: cut at ${cut}`);
    // every value a current browser sends has its name in our tables (a new one fails here first)
    const unknown = [...h.cipherSuites, ...h.groups, ...h.signatureAlgorithms, ...h.extensions].filter((x) => String(x.name).startsWith('unknown'));
    assert.deepEqual(unknown.map((x) => x.id), [], `${name}: values not in our tables`);
    const s = summarize(h);
    assert.ok(s.versions.includes('TLS 1.3'));
    assert.ok(!s.cipherSuites.includes('GREASE'));
  }
  const chrome = parseClientHello(Buffer.from(browsers.chromium.hex, 'hex'));
  // Chromium sends GREASE values (RFC 8701) and its post-quantum share first
  assert.ok(chrome.cipherSuites[0].grease);
  assert.ok(chrome.extensions.some((e) => e.grease));
  assert.deepEqual(chrome.alpn, ['h2', 'http/1.1']);
});

test('GREASE values are recognised; hostile and non-TLS bytes are refused, never misread', () => {
  for (const v of [0x0a0a, 0x1a1a, 0xfafa]) assert.ok(isGrease(v));
  for (const v of [0x0a1a, 0x1301, 0x001d]) assert.ok(!isGrease(v));
  assert.throws(() => parseClientHello(Buffer.from('GET / HTTP/1.1\r\nHost: x\r\n\r\n')), /plain HTTP/);
  assert.throws(() => parseClientHello(Buffer.from('1503010002020a', 'hex')), /not a handshake/);
  assert.throws(() => parseClientHello(Buffer.from('16090100040200000', 'hex').subarray(0, 9)), HelloFormatError);
  // a ServerHello (type 2) is not what a browser sends first
  assert.throws(() => parseClientHello(Buffer.from('16030100040200000000', 'hex')), /not a ClientHello/);
  // a hello whose cipher suite list claims more bytes than it has
  const body = Buffer.concat([Buffer.from('0303', 'hex'), Buffer.alloc(32), Buffer.from('00' + 'ffff', 'hex')]);
  const hs = Buffer.concat([Buffer.from([1, 0, 0, body.length]), body]);
  const rec = Buffer.concat([Buffer.from([22, 3, 1, 0, hs.length]), hs]);
  assert.throws(() => parseClientHello(rec), /runs past the end/);
});

/** A certificate for hello.lab.test, made with openssl for this test. */
function certificate() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hello-test-'));
  const key = path.join(dir, 'key.pem');
  const cert = path.join(dir, 'cert.pem');
  require('node:child_process').execFileSync('openssl', ['req', '-x509', '-newkey', 'ec', '-pkeyopt', 'ec_paramgen_curve:prime256v1', '-nodes', '-days', '1', '-subj', '/CN=hello.lab.test', '-keyout', key, '-out', cert], { stdio: 'ignore' });
  return { key, cert, dir };
}

/** One HTTPS GET over a fresh TLS connection; `slow` sends the hello a few bytes at a time. */
function get(port, { origin, slow = false, path: p = '/' } = {}) {
  return new Promise((resolve, reject) => {
    const raw = net.connect(port, '127.0.0.1');
    let stream = raw;
    if (slow) {
      // cut every write into 7-byte pieces, spaced out, so the hello arrives in many reads
      const write = raw.write.bind(raw);
      let chain = Promise.resolve();
      raw.write = (chunk, ...rest) => {
        const buf = Buffer.from(chunk);
        for (let i = 0; i < buf.length; i += 7) chain = chain.then(() => new Promise((r) => setTimeout(() => (write(buf.subarray(i, i + 7)), r()), 1)));
        const cb = rest.find((x) => typeof x === 'function');
        if (cb) chain.then(() => cb());
        return true;
      };
    }
    const s = tls.connect({ socket: stream, servername: 'hello.lab.test', ALPNProtocols: ['h2', 'http/1.1'], rejectUnauthorized: false }, () => {
      s.write(`GET ${p} HTTP/1.1\r\nHost: hello.lab.test\r\n${origin ? `Origin: ${origin}\r\n` : ''}\r\n`);
    });
    let text = '';
    s.on('data', (d) => (text += d));
    s.on('end', () => {
      const [head, body] = text.split('\r\n\r\n');
      resolve({ alpn: s.alpnProtocol, head, body });
    });
    s.on('error', reject);
  });
}

test('the hello server reads the hello, completes the handshake and answers with what it read', async () => {
  const { key, cert, dir } = certificate();
  const port = await freePort();
  const seen = [];
  const server = createHelloServer({ certFile: cert, keyFile: key, origins: ['https://nexoraguru.in'], onHello: (raw) => seen.push(raw.length) });
  await new Promise((r) => server.listen(port, '127.0.0.1', r));
  try {
    const r = await get(port, { origin: 'https://nexoraguru.in' });
    assert.equal(r.alpn, 'http/1.1', 'the server picks HTTP/1.1 from what Node offered');
    assert.match(r.head, /^HTTP\/1\.1 200/);
    assert.match(r.head, /access-control-allow-origin: https:\/\/nexoraguru\.in/i);
    assert.match(r.head, /timing-allow-origin: \*/i);
    assert.match(r.head, /connection: close/i);
    const body = JSON.parse(r.body);
    assert.equal(body.hello.serverName, 'hello.lab.test');
    assert.deepEqual(body.hello.alpn, ['h2', 'http/1.1']);
    assert.ok(body.summary.versions.includes('TLS 1.3'));
    assert.equal(body.negotiated.tlsVersion, 'TLSv1.3');
    assert.equal(body.negotiated.alpn, 'http/1.1');

    // the same, with the hello arriving 7 bytes at a time
    const slow = await get(port, { slow: true });
    assert.match(slow.head, /^HTTP\/1\.1 200/);
    assert.doesNotMatch(slow.head, /access-control-allow-origin/i);
    assert.equal(seen.length, 2);

    // only GET / answers
    assert.match((await get(port, { path: '/admin' })).head, /^HTTP\/1\.1 404/);

    // plain HTTP to the TLS port: the connection is closed, nothing is answered
    const plain = await new Promise((resolve) => {
      const c = net.connect(port, '127.0.0.1', () => c.write('GET / HTTP/1.1\r\nHost: x\r\n\r\n'));
      let got = '';
      c.on('data', (d) => (got += d));
      c.on('close', () => resolve(got));
    });
    assert.equal(plain, '');
  } finally {
    server.close();
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('a connection that never sends its hello is closed after the timeout', async () => {
  const { key, cert, dir } = certificate();
  const port = await freePort();
  const server = createHelloServer({ certFile: cert, keyFile: key, helloTimeoutMs: 200 });
  await new Promise((r) => server.listen(port, '127.0.0.1', r));
  try {
    const t0 = Date.now();
    await new Promise((resolve) => {
      const c = net.connect(port, '127.0.0.1', () => c.write(Buffer.from('160301', 'hex')));
      c.on('close', resolve);
      c.on('error', () => {});
    });
    assert.ok(Date.now() - t0 < 3000);
  } finally {
    server.close();
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
