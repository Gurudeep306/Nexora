// Admin console addresses (docs/redesign/06 F0; the owner's O11): each
// section and each member's sheet has its own address, old ?section= links
// are redirected keeping the rest of the query, and the Site map recognises
// both forms, so a hidden section stays hidden at its new address.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const sitemap = require('../src/sitemap');

const load = () => import(pathToFileURL(path.join(__dirname, '../client/src/components/admin/console/addresses.ts')).href);

test('every section has its own address; site is /admin/settings', async () => {
  const { adminPath, sectionOf } = await load();
  assert.equal(adminPath('overview'), '/admin');
  assert.equal(adminPath('users'), '/admin/users');
  assert.equal(adminPath('site'), '/admin/settings');
  assert.equal(adminPath('users', 'asha_k'), '/admin/users/asha_k');
  assert.equal(sectionOf(undefined), 'overview');
  assert.equal(sectionOf('settings'), 'site');
  assert.equal(sectionOf('audit'), 'audit');
});

test('old links redirect, keeping the rest of the query', async () => {
  const { legacyTarget } = await load();
  assert.equal(legacyTarget(''), null);
  assert.equal(legacyTarget('?q=bob'), null, 'a plain filter is not an old link');
  assert.equal(legacyTarget('?section=sitemap'), '/admin/sitemap');
  assert.equal(legacyTarget('?section=site'), '/admin/settings');
  assert.equal(legacyTarget('?section=overview'), '/admin');
  assert.equal(legacyTarget('?section=users&user=asha_k'), '/admin/users/asha_k');
  assert.equal(legacyTarget('?section=moderation&user=asha_k'), '/admin/users/asha_k');
  assert.equal(legacyTarget('?section=audit&action=user.delete'), '/admin/audit?action=user.delete');
});

test('the Site map knows each admin section at its new and old address', () => {
  const parts = sitemap.PARTS.filter((p) => p.adminSection).map((p) => [p.id, new RegExp(p.pages, 'i')]);
  const owner = (url) => parts.filter(([, re]) => re.test(url)).map(([id]) => id);
  assert.deepEqual(owner('/admin'), ['admin.overview']);
  assert.deepEqual(owner('/admin/users/asha_k'), ['admin.users']);
  assert.deepEqual(owner('/admin/settings'), ['admin.site']);
  assert.deepEqual(owner('/admin?section=site'), ['admin.site']);
  assert.deepEqual(owner('/admin/audit?action=x'), ['admin.audit']);
  assert.deepEqual(owner('/administrator'), []);
  // Every admin section part matches its own address.
  for (const [id, re] of parts) {
    const sec = id.slice('admin.'.length);
    const url = sec === 'overview' ? '/admin' : `/admin/${sec === 'site' ? 'settings' : sec}`;
    assert.ok(re.test(url), `${id} at ${url}`);
  }
});
