// The repository never tracks installed packages: a committed node_modules
// (even a symlink, which `node_modules/` in .gitignore does not match) would
// replace the server's own on deploy (`git checkout --force`, then `npm ci`).
const test = require('node:test');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const path = require('node:path');

test('no node_modules is tracked, as a folder or a link', () => {
  let files;
  try {
    files = execFileSync('git', ['ls-files', '-z'], { cwd: path.join(__dirname, '..'), encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }).split('\0');
  } catch {
    return; // not a git checkout (a packed copy): nothing to check
  }
  const tracked = files.filter((f) => /(^|\/)node_modules(\/|$)/.test(f));
  assert.deepEqual(tracked, []);
});
