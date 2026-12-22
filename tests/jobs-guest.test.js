// Jobs open to visitors without an account (client/src/pages/jobs/guest.ts;
// owner, 2026-12-21): a link from the Telegram channel never asks to sign in.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const src = fs.readFileSync(path.join(__dirname, '../client/src/pages/jobs/guest.ts'), 'utf8');
const re = new RegExp(src.match(/JOBS_GUEST_PATH = \/(.+)\/\n/)[1]);

test('openings, each opening and the companies are open to visitors', () => {
  for (const p of ['/jobs', '/jobs/', '/jobs/11854', '/jobs/11854-software-engineer-intern', '/jobs/companies', '/jobs/companies/cloudsek', '/jobs/psu']) assert.ok(re.test(p), p);
});

test('the tracker, Admin and other pages still need an account', () => {
  for (const p of ['/jobs/tracker', '/jobs/companies/a/b', '/admin/jobs', '/jobsx', '/home', '/jobs/tracker/board']) assert.equal(re.test(p), false, p);
});

test('the server keeps the same list, and lets Jobs reads through private mode', () => {
  const { isPublicPath } = require('../src/authz/access');
  const server = fs.readFileSync(path.join(__dirname, '../src/authz/access.js'), 'utf8').match(/const JOBS_GUEST_PATH = \/(.+)\/;/)[1];
  assert.equal(server, re.source, 'client and server lists match');
  for (const p of ['/jobs', '/jobs/11854-x', '/api/jobs/openings', '/api/jobs/openings/12', '/api/jobs/stats', '/api/jobs/suggest', '/api/jobs/companies/cloudsek', '/api/jobs/logo/okta']) assert.ok(isPublicPath(p), p);
  for (const p of ['/api/jobs/me/tracker', '/api/jobs/openings/12/report', '/api/jobs/admin/telegram', '/jobs/tracker']) assert.equal(isPublicPath(p), false, p);
});
