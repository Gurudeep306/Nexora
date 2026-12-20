#!/usr/bin/env node
/*
  Jobs: fill a development database with sample openings, offline.

    DB_PATH=/path/to/dev.db node scripts/jobs/dev-seed.cjs [--count 160]

  Every company here is made up (domains end in .example, which never
  resolves), so nothing on a developer's screen can be mistaken for a real
  opening. The postings go through the real pipeline (shape → storeRun), so
  the sections, skills, pay, experience, trust and duplicates are exactly what
  the live fetcher would store. Never run against the production database:
  the script refuses when NODE_ENV is production.
*/
'use strict';

if (process.env.NODE_ENV === 'production') {
  console.error('dev-seed: refusing to run with NODE_ENV=production.');
  process.exit(1);
}
const path = require('path');
const root = path.join(__dirname, '../..');
const { run, get } = require(path.join(root, 'src/db.js'));
const { ensureJobsSchema } = require(path.join(root, 'src/jobs/schema.js'));
const { shape, storeRun } = require(path.join(root, 'src/jobs/pipeline.js'));
const { syncRegistry, SOURCE_BY_ID } = require(path.join(root, 'src/jobs/run.js'));
const { POSTINGS, COMPANIES } = require(path.join(root, 'tests/fixtures/jobs/sample-postings.js'));

(async () => {
  await ensureJobsSchema();
  await syncRegistry();
  // The sample run must not reach the network: park every real company.
  await run("UPDATE jobs_companies SET state = 'hidden' WHERE domain NOT LIKE '%.example'");
  const at = new Date().toISOString();
  for (const c of COMPANIES) {
    await run(
      `INSERT INTO jobs_companies (id, name, domain, kind, hq, about, careers_url, ats_kind, ats, india, state, due_at, created_at, updated_at)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)
       ON CONFLICT(id) DO UPDATE SET name = excluded.name, domain = excluded.domain, kind = excluded.kind, hq = excluded.hq, about = excluded.about,
         careers_url = excluded.careers_url, state = 'live'`,
      [c.id, c.name, c.domain, c.kind, c.hq, c.about, `https://careers.${c.domain}/`, c.ats, JSON.stringify([{ kind: c.ats, slug: c.id }]), 1, 'live', '2999-01-01T00:00:00Z', at, at],
    );
  }
  let total = 0;
  for (const c of COMPANIES) {
    const company = { ...(await get('SELECT * FROM jobs_companies WHERE id = ?', [c.id])), ats: { kind: c.ats, slug: c.id } };
    const source = SOURCE_BY_ID.get(c.ats);
    const postings = POSTINGS.filter((p) => p.company === c.id);
    const shaped = postings.map((p) => ({ posting: p, result: shape(company, source, p) }));
    const counts = await storeRun(company, source, shaped, { at });
    // Back-date first sight to the posting date, so the hiring timeline has history.
    for (const p of postings) {
      const link = await get('SELECT opening_id FROM jobs_opening_sources WHERE source_id = ? AND company_id = ? AND external_id = ?', [source.id, c.id, String(p.externalId)]);
      if (link && p.postedAt) await run('UPDATE jobs_openings SET first_seen = ? WHERE id = ? AND first_seen > ?', [p.postedAt, link.opening_id, p.postedAt]);
    }
    const n = await get("SELECT COUNT(*) AS n, SUM(in_india) AS india FROM jobs_openings WHERE company_id = ? AND status = 'open' AND review_state IN ('none','approved')", [c.id]);
    await run('UPDATE jobs_companies SET open_count = ?, india_count = ?, last_ok = ?, last_run = ? WHERE id = ?', [n.n || 0, n.india || 0, at, at, c.id]);
    total += counts.added;
  }
  // A few closed ones, for the archive and the timeline.
  await run("UPDATE jobs_openings SET status = 'closed', closed_at = ? WHERE id IN (SELECT id FROM jobs_openings WHERE company_id IN (SELECT id FROM jobs_companies WHERE domain LIKE '%.example') ORDER BY id DESC LIMIT 6)", [at]);
  console.log(`dev-seed: ${total} sample openings from ${COMPANIES.length} made-up companies.`);
  process.exit(0);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
