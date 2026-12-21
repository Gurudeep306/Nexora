/*
  The AI lab, the kit gallery, the Engineering studio and Engineering design
  are off the website (owner's choice, 2026-12-21; client/src/config/labs.ts):
  every way in goes through LABS_OPEN, and the live deploy never sets it.
*/
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const LABS = { '/ai-lab': 'AiLabPage', '/kit': 'KitPage', '/engineering-studio': 'EngineeringStudioPage', '/engineering-studio/:source/:lesson': 'EngineeringStudioPage', '/engineering-design': 'EngineeringDesignPage' };

test('each lab has an address only where LABS_OPEN is true', () => {
  const app = read('client/src/App.tsx');
  for (const [address, page] of Object.entries(LABS)) {
    const line = app.split('\n').find((l) => l.includes(`path="${address}"`));
    assert.ok(line?.trim().startsWith(`{${page} && <Route`), address);
    assert.match(read('client/src/config/labs.ts'), new RegExp(`export const ${page} = LABS_OPEN \\? lazy\\(`));
    assert.doesNotMatch(read('client/src/routes.ts'), new RegExp(page), `${page} is never prefetched`);
  }
  assert.match(read('client/src/config/labs.ts'), /LABS_OPEN = import\.meta\.env\.DEV \|\| import\.meta\.env\.VITE_LABS === '1'/);
});

test('only the browser checks build with the labs, never the deploy', () => {
  const dir = path.join(ROOT, '.github/workflows');
  const users = fs.readdirSync(dir).filter((f) => fs.readFileSync(path.join(dir, f), 'utf8').includes('VITE_LABS'));
  assert.deepEqual(users.sort(), ['engineering-browser.yml', 'ink-pictures.yml']);
});

test('the site map offers no closed address', () => {
  const { PARTS } = require('../src/sitemap');
  for (const p of PARTS) {
    for (const a of ['/ai-lab', '/kit', '/engineering-studio', '/engineering-design']) {
      assert.notEqual(p.href, a, p.id);
      if (p.pages && p.id === 'staff_pages') assert.doesNotMatch(a, new RegExp(p.pages));
    }
  }
});
