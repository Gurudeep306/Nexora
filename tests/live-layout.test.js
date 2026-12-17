'use strict';
/*
  The room stage's layout (plan 05 §16, client/src/live/layout.ts): for every
  count 1–49 at a phone, a tablet, a laptop and a desktop: no tile outside
  the stage, no overlap, tiles fill at least 80% of the stage height when
  nothing is presented, the filmstrip goes by orientation, and pages appear
  when the stage is too narrow for the count.
*/
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const load = () => import(pathToFileURL(path.join(__dirname, '..', 'client', 'src', 'live', 'layout.ts')).href);
const SIZES = [[360, 640], [768, 1024], [1440, 900], [1920, 1080]];
const EPS = 1e-6;
const inside = (r, W, H) => r.x >= -EPS && r.y >= -EPS && r.x + r.w <= W + EPS && r.y + r.h <= H + EPS && r.w > 0 && r.h > 0;
const overlap = (a, b) => a.x < b.x + b.w - EPS && b.x < a.x + a.w - EPS && a.y < b.y + b.h - EPS && b.y < a.y + a.h - EPS;
const noOverlap = (rects, label) => {
  for (let i = 0; i < rects.length; i++) for (let j = i + 1; j < rects.length; j++) assert.ok(!overlap(rects[i], rects[j]), `${label}: tiles ${i} and ${j} overlap`);
};

test("LiveKit's table: the smallest layout that fits, smaller when the stage is narrow", async () => {
  const { selectGridLayout, GRID_LAYOUTS } = await load();
  const pick = (n, w, h) => selectGridLayout(GRID_LAYOUTS, n, w, h).name;
  assert.equal(pick(1, 1400, 800), '1x1');
  assert.equal(pick(2, 1400, 800), '2x1');
  assert.equal(pick(2, 400, 800), '1x2');
  assert.equal(pick(4, 1400, 800), '2x2');
  assert.equal(pick(5, 1400, 800), '3x3');
  assert.equal(pick(12, 1400, 800), '4x4');
  assert.equal(pick(20, 1400, 800), '5x5');
  assert.equal(pick(20, 800, 800), '3x3', 'too narrow for 5x5 or 4x4');
  assert.equal(pick(4, 500, 800), '1x2', 'under 560 wide: no 2x2');
});

test('every count at every size: inside the stage, no overlap, filling the height, pages when needed', async () => {
  const { selectLayout } = await load();
  for (const [W, H] of SIZES) {
    for (let n = 1; n <= 49; n++) {
      const label = `${n} at ${W}×${H}`;
      const first = selectLayout({ count: n, width: W, height: H });
      assert.equal(first.mode, 'grid', label);
      const { pages, pageSize } = first.grid;
      assert.equal(pages, Math.ceil(n / pageSize), label);
      let shown = 0;
      for (let p = 0; p < pages; p++) {
        const L = selectLayout({ count: n, width: W, height: H, page: p });
        assert.equal(L.first, p * pageSize, label);
        assert.equal(L.tiles.length, Math.min(pageSize, n - p * pageSize), `${label} page ${p}`);
        for (const r of L.tiles) assert.ok(inside(r, W, H), `${label}: a tile leaves the stage`);
        noOverlap(L.tiles, label);
        const top = Math.min(...L.tiles.map((r) => r.y));
        const bottom = Math.max(...L.tiles.map((r) => r.y + r.h));
        assert.ok((bottom - top) / H >= 0.8, `${label}: tiles fill ${(((bottom - top) / H) * 100).toFixed(0)}% of the height`);
        if (pages > 1) {
          assert.ok(L.pager && inside(L.pager, W, H), `${label}: pager`);
          for (const r of L.tiles) assert.ok(!overlap(r, L.pager), `${label}: a tile covers the pager`);
        } else assert.equal(L.pager, null);
        shown += L.tiles.length;
      }
      assert.equal(shown, n, `${label}: everyone is on some page`);
      // A phone never shows more than 4 a page.
      if (W < 640) assert.ok(pageSize <= 4, label);
      assert.ok(inside(first.self, W, H), `${label}: self view`);
    }
  }
});

test('a share takes the stage; people go to a filmstrip on the right (landscape) or below (portrait)', async () => {
  const { selectLayout } = await load();
  for (const [W, H] of SIZES) {
    for (const n of [1, 3, 8, 30]) {
      for (const shares of [1, 2]) {
        const label = `${n} people, ${shares} shares at ${W}×${H}`;
        const L = selectLayout({ count: n, width: W, height: H, presenting: shares });
        assert.equal(L.mode, 'presenting');
        assert.equal(L.presentation.length, shares, label);
        assert.equal(L.filmstrip.side, W >= H ? 'right' : 'below', label);
        const all = [...L.presentation, ...L.tiles];
        for (const r of all) assert.ok(inside(r, W, H), `${label}: inside`);
        noOverlap(all, label);
        assert.ok(L.tiles.length >= 1 && L.tiles.length <= n, label);
        assert.equal(L.filmstrip.scrolls, L.tiles.length < n, label);
        if (W >= H) assert.ok(L.filmstrip.rect.w >= 160 && L.filmstrip.rect.w <= 220, label);
        // The share is the biggest thing on the stage.
        const share = L.presentation[0];
        assert.ok(share.w * share.h > L.tiles[0].w * L.tiles[0].h, label);
      }
    }
  }
  const solo = selectLayout({ count: 0, width: 1440, height: 900, presenting: 1 });
  assert.equal(solo.filmstrip, null);
  assert.deepEqual(solo.presentation[0], { x: 12, y: 12, w: 1416, h: 876 }, 'nobody else: the share fills the stage');
});

test('alone: a small self view and the invite card in the middle, not a split', async () => {
  const { selectLayout } = await load();
  const L = selectLayout({ count: 0, width: 1440, height: 900 });
  assert.equal(L.mode, 'alone');
  assert.equal(L.tiles.length, 0);
  assert.equal(L.self.w, 240);
  assert.ok(L.invite && inside(L.invite, 1440, 900));
  assert.ok(!overlap(L.invite, L.self));
  assert.equal(selectLayout({ count: 0, width: 360, height: 640 }).self.w, 112);
  assert.equal(selectLayout({ count: 3, width: 1440, height: 900 }).self.w, 200);
  assert.equal(selectLayout({ count: 3, width: 360, height: 640 }).padding, 8);
  assert.equal(selectLayout({ count: 3, width: 1440, height: 900 }).padding, 12);
});

test('fit keeps the old stage behaviour', async () => {
  const { fit } = await load();
  assert.deepEqual(fit(1, 1600, 900, 16 / 9, 0), { cols: 1, tw: 1600, th: 900 });
  assert.equal(fit(4, 1600, 900, 16 / 9).cols, 2);
});
