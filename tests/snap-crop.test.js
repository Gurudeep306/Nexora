'use strict';
/*
  Snap's crop and straighten (plan 05 §27, client/src/pages/hand/crop.ts):
  four corners of a photographed page map exactly onto a flat rectangle,
  and the page drawn flat has straight, evenly spaced lines.
*/
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const load = () => import(pathToFileURL(path.join(__dirname, '..', 'client', 'src', 'pages', 'hand', 'crop.ts')).href);
const near = (a, b, eps = 1e-6) => Math.abs(a - b) <= eps;
const P = (x, y) => ({ x, y });

test('the four corners land exactly on the rectangle, and back', async () => {
  const { homography, apply, invert } = await load();
  const photo = [P(120, 80), P(910, 140), P(980, 1180), P(60, 1100)];
  const rect = [P(0, 0), P(800, 0), P(800, 1100), P(0, 1100)];
  const H = homography(photo, rect);
  assert.ok(H);
  photo.forEach((p, i) => {
    const q = apply(H, p);
    assert.ok(near(q.x, rect[i].x, 1e-6) && near(q.y, rect[i].y, 1e-6), `corner ${i}`);
  });
  const back = invert(H);
  for (const p of [P(400, 550), P(10, 20), P(790, 1090)]) {
    const q = apply(back, apply(H, p));
    assert.ok(near(q.x, p.x, 1e-6) && near(q.y, p.y, 1e-6));
  }
});

test('a page photographed at a slant comes out with straight, evenly spaced lines', async () => {
  const { homography, apply, sampler } = await load();
  // A true page (600 × 800) with ruled lines every 100, seen at a slant.
  const page = [P(0, 0), P(600, 0), P(600, 800), P(0, 800)];
  const seen = [P(100, 50), P(650, 120), P(700, 900), P(40, 820)];
  const camera = homography(page, seen);
  // The student puts the four corners on the photo; the crop maps the flat page back into it.
  const map = sampler(seen, { w: 600, h: 800 });
  for (let y = 100; y < 800; y += 100) {
    for (const x of [0, 150, 300, 450, 600]) {
      const inPhoto = apply(map, P(x, y));
      const truth = apply(camera, P(x, y));
      assert.ok(near(inPhoto.x, truth.x, 1e-6) && near(inPhoto.y, truth.y, 1e-6), `(${x}, ${y})`);
    }
  }
});

test('size, corner order, usable outlines and the starting corners', async () => {
  const { flatSize, orderCorners, isUsable, startQuad, homography } = await load();
  assert.deepEqual(flatSize([P(0, 0), P(800, 0), P(800, 1000), P(0, 1000)]), { w: 800, h: 1000 });
  assert.deepEqual(flatSize([P(0, 0), P(4000, 0), P(4000, 3000), P(0, 3000)], 2400), { w: 2400, h: 1800 });
  const ordered = orderCorners([P(900, 1000), P(100, 90), P(80, 950), P(880, 60)]);
  assert.deepEqual(ordered, [P(100, 90), P(880, 60), P(900, 1000), P(80, 950)]);
  assert.equal(isUsable(ordered), true);
  assert.equal(isUsable([P(0, 0), P(100, 100), P(100, 0), P(0, 100)]), false, 'crossed');
  assert.equal(isUsable([P(0, 0), P(10, 0), P(10, 10), P(0, 10)]), false, 'too small');
  assert.equal(isUsable([P(0, 0), P(100, 0), P(200, 0), P(0, 100)]), false, 'three in a line');
  assert.equal(isUsable([P(0, 0), P(100, 0), P(30, 30), P(0, 100)]), false, 'not convex');
  assert.deepEqual(startQuad(1000, 500, 0.1), [P(100, 50), P(900, 50), P(900, 450), P(100, 450)]);
  assert.equal(homography([P(0, 0), P(1, 1), P(2, 2), P(3, 3)], [P(0, 0), P(1, 0), P(1, 1), P(0, 1)]), null, 'degenerate');
  assert.throws(() => orderCorners([P(0, 0)]));
});
