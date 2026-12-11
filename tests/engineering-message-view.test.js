'use strict';
/*
  The message view's state (client/src/engineering/views/message/message.ts;
  docs/engineering/modules/02.md, "the message view"): which exchange is
  shown at each step of the recorded pilot run, each message written exactly
  as HTTP/1.1 puts it on the wire (RFC 9112 §2–4), content lengths in bytes
  that agree with Content-Length, a lost answer, a server-only run, and the
  words the view uses in English and the pseudo-language.
*/
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const ROOT = path.join(__dirname, '..');
const M = () => import(pathToFileURL(path.join(ROOT, 'client/src/engineering/views/message/message.ts')).href);
const run = (name) => JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures', 'engineering', 'events', `${name}.json`), 'utf8'));
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

test('the pilot run, step by step: the exchange each step shows', async () => {
  const { messageState } = await M();
  const r = run('pilot');
  const at = (k, sel) => messageState(r.events, r.steps, k, sel);

  const first = at(0);
  assert.equal(first.exchanges.length, 1);
  assert.equal(first.shown.request.start, 'GET /cart HTTP/1.1');
  assert.deepEqual(first.shown.request.parts, ['GET', '/cart', 'HTTP/1.1']);
  assert.equal(first.shown.request.content, '', 'a GET carries no content');
  assert.equal(first.shown.request.bytes, 0);
  assert.equal(first.shown.response.start, 'HTTP/1.1 200 OK');
  assert.ok(first.shown.request.now && first.shown.response.now, 'sent and answered in this step');

  const pay = at(1);
  assert.equal(pay.exchanges.length, 2);
  assert.equal(pay.shown.request.start, 'POST /orders HTTP/1.1');
  assert.equal(pay.shown.request.bytes, 19);
  assert.ok(pay.shown.request.fields.some(([n, v]) => n === 'Content-Type' && v === 'application/x-www-form-urlencoded'));

  // Step 2 only shows the browser's "send again?" question: no message moved, so the last one stays.
  const ask = at(2);
  assert.equal(ask.exchanges.length, 2);
  assert.equal(ask.shown.seq, pay.shown.seq);
  assert.equal(ask.shown.request.now, false, 'nothing is lit when nothing was sent');

  const last = at(r.steps.length - 1);
  assert.equal(last.shown.response.start, 'HTTP/1.1 500 Internal Server Error');
  assert.deepEqual(last.shown.response.parts, ['HTTP/1.1', '500', 'Internal Server Error']);

  // Selecting an event shows the exchange it belongs to (the views follow the selection).
  assert.equal(at(r.steps.length - 1, 2).shown.request.start, 'GET /cart HTTP/1.1');
  assert.equal(at(r.steps.length - 1, 100).shown.request.start, 'POST /orders HTTP/1.1', 'a response selects its exchange too');
});

test('every content length is in bytes and agrees with Content-Length', async () => {
  const { messageState, fieldOf } = await M();
  for (const name of ['pilot', 'busy', 'pilot-no-resend', 'pilot-slow']) {
    const r = run(name);
    const { exchanges } = messageState(r.events, r.steps, r.steps.length - 1);
    assert.ok(exchanges.length > 0, name);
    for (const x of exchanges)
      for (const m of [x.request, x.response].filter(Boolean)) {
        const said = fieldOf(m, 'content-length');
        if (said !== undefined) assert.equal(m.bytes, Number(said), `${name} ${m.start}: Content-Length ${said}, content ${m.bytes} bytes`);
      }
  }
});

test('wireText: the start line, one line per field, the empty line, then the content', async () => {
  const { wireText, byteLength, fieldOf } = await M();
  const m = { seq: 0, now: false, start: 'POST /orders HTTP/1.1', parts: ['POST', '/orders', 'HTTP/1.1'], fields: [['Host', 'shop.example'], ['Content-Type', 'application/x-www-form-urlencoded'], ['Content-Length', '15']], content: 'item=book&qty=2', bytes: 15 };
  assert.equal(wireText(m), 'POST /orders HTTP/1.1\r\nHost: shop.example\r\nContent-Type: application/x-www-form-urlencoded\r\nContent-Length: 15\r\n\r\nitem=book&qty=2');
  assert.equal(wireText({ ...m, fields: [], content: '' }), 'POST /orders HTTP/1.1\r\n\r\n', 'no fields and no content still end with the empty line');
  assert.equal(byteLength('item=book&qty=2'), 15);
  assert.equal(byteLength('₹499'), 6, 'the rupee sign is 3 bytes in UTF-8');
  assert.equal(byteLength('नमस्ते'), 18, 'six Devanagari code points, 3 bytes each');
  assert.equal(fieldOf(m, 'content-TYPE'), 'application/x-www-form-urlencoded', 'field names are case-insensitive');
  assert.equal(fieldOf(m, 'Accept'), undefined);
});

test('a lost answer, an answer still on its way, and a run with no browser', async () => {
  const { messageState } = await M();
  const send = (seq, url) => ({ seq, kind: 'http.send', data: { method: 'POST', url, headers: [['Host', 'shop.example']], body: 'item=book' } });
  const lost = messageState([send(0, 'https://shop.example/orders'), { seq: 1, kind: 'http.lost', data: { url: 'https://shop.example/orders', status: 200 } }], [{ from: 0, to: 1 }], 0);
  assert.equal(lost.shown.response, null);
  assert.deepEqual(lost.shown.lost, { seq: 1, now: true, status: 200 });

  const waiting = messageState([send(0, 'https://shop.example/orders')], [{ from: 0, to: 0 }], 0);
  assert.equal(waiting.shown.response, null);
  assert.equal(waiting.shown.lost, null);

  // The Sandbox alone: http.request / http.response, the answer carries no URL.
  const server = messageState(
    [
      { seq: 0, kind: 'http.request', data: { method: 'GET', url: 'https://shop.example/cart?x=1', path: '/cart?x=1', headers: [['Host', 'shop.example']], body: '' } },
      { seq: 1, kind: 'http.response', data: { status: 404, headers: [['Content-Length', '9']], body: 'not found' } },
    ],
    [{ from: 0, to: 1 }],
    0,
  );
  assert.equal(server.shown.request.start, 'GET /cart?x=1 HTTP/1.1', 'the target keeps its query');
  assert.equal(server.shown.response.start, 'HTTP/1.1 404 Not Found', 'the standard reason phrase when the engine gave none');

  assert.equal(messageState([], [], 0).shown, null, 'no request yet');
});

test('the view takes every word from the interface catalogue, in English and the pseudo-language', () => {
  const en = JSON.parse(read('client/src/engineering/i18n/en.json'));
  const pseudo = JSON.parse(read('client/src/engineering/i18n/pseudo.json'));
  const src = read('client/src/engineering/views/message/MessageView.tsx');
  const ids = new Set([...src.matchAll(/'(eng\.ui\.[a-z.-]+)'/g)].map((m) => m[1]));
  for (const k of ['method', 'target', 'version', 'status', 'reason', 'request', 'response']) ids.add(`eng.ui.message.${k}`);
  for (const id of ids) {
    assert.ok(en[id], `${id} is in en.json`);
    assert.ok(pseudo[id], `${id} is in pseudo.json`);
  }
  assert.ok(en['eng.ui.view.message']);
});
