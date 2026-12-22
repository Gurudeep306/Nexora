// Jobs: more companies are found by checking candidates' job feeds, offline
// here (stub systems). Only a board that confirms the company joins the list;
// an unconfirmed board waits; a board another company has is never taken.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nexora-discover-'));
process.env.DB_PATH = path.join(tmp, 'test.db');
const D = require('../src/jobs/discover');
const { get, run } = require('../src/db');
const { ensureJobsSchema } = require('../src/jobs/schema');

test('the candidate list is well formed and large', () => {
  const list = D.candidates();
  assert.ok(list.length >= 900, `${list.length} candidates`);
  const domains = new Set();
  for (const c of list) {
    assert.match(c.domain, /^[a-z0-9.-]+\.[a-z]{2,}$/, c.name);
    assert.ok(c.slugs.length >= 1, c.name);
    domains.add(c.domain);
  }
  const lines = D.candidates('Acme | acme.example | acme-co\n# note\nBad line without domain\n');
  assert.deepEqual(lines, [{ name: 'Acme', domain: 'acme.example', slugs: ['acme', 'acme-co'] }]);
});

test('confirmed boards join, unconfirmed wait, taken boards are left alone', async () => {
  await ensureJobsSchema();
  const at = new Date().toISOString();
  await run("INSERT INTO jobs_companies (id, name, domain, ats_kind, ats, state, created_at, updated_at) VALUES ('taken-co','Taken Co','taken.example','lever',?, 'live', ?, ?)", [JSON.stringify([{ kind: 'lever', slug: 'shared' }]), at, at]);
  const list = D.candidates('Good Co | good.example\nUnsure Co | unsure.example\nCopy Co | copy.example | shared\nNothing Co | nothing.example\n');
  const systems = {
    async greenhouse(slug) {
      if (slug === 'goodco') return { jobs: 12, india: 4, confirmed: true };
      if (slug === 'unsureco') return { jobs: 3, india: 0, confirmed: false };
      return null;
    },
    async lever(slug) {
      return slug === 'shared' ? { jobs: 5, india: 1, confirmed: true } : null;
    },
  };
  const r = await D.step({ perTick: 10, list, systems });
  const by = Object.fromEntries(r.tried.map((t) => [t.name, t.state]));
  assert.deepEqual(by, { 'Good Co': 'added', 'Unsure Co': 'unconfirmed', 'Copy Co': 'taken', 'Nothing Co': 'none' });
  const good = await get("SELECT * FROM jobs_companies WHERE id = 'good-co'");
  assert.equal(good.state, 'live');
  assert.deepEqual(JSON.parse(good.ats), [{ kind: 'greenhouse', slug: 'goodco' }]);
  assert.equal(await get("SELECT id FROM jobs_companies WHERE id = 'unsure-co'"), undefined);
  assert.equal(await get("SELECT id FROM jobs_companies WHERE id = 'copy-co'"), undefined, 'a board another company has is not taken');
  // Tried candidates are not tried again at once.
  assert.equal((await D.step({ perTick: 10, list, systems })).tried.length, 0);
});

test.after(() => fs.rmSync(tmp, { recursive: true, force: true }));
