// Jobs tables (docs/jobs/README.md §14). Core store unless noted; the fetch
// cache lives in the cache store and run records in the logs store
// (src/db-stores.js), and no statement touches two stores.
'use strict';

const { run, all } = require('../db');

let ready = null;

function ensureJobsSchema() {
  if (ready) return ready;
  ready = (async () => {
    const stmts = [
      `CREATE TABLE IF NOT EXISTS jobs_sources (
        id TEXT PRIMARY KEY,
        kind TEXT NOT NULL,
        tier INTEGER NOT NULL,
        label TEXT NOT NULL,
        enabled INTEGER NOT NULL DEFAULT 0,
        terms_url TEXT,
        terms_checked_at TEXT,
        terms_note TEXT,
        credit_text TEXT,
        credit_url TEXT,
        settings TEXT,
        last_run TEXT,
        last_ok TEXT,
        last_count INTEGER,
        last_added INTEGER,
        last_closed INTEGER,
        last_error TEXT,
        error_streak INTEGER NOT NULL DEFAULT 0,
        updated_by TEXT,
        updated_at TEXT
      )`,
      `CREATE TABLE IF NOT EXISTS jobs_companies (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        domain TEXT,
        kind TEXT,
        hq TEXT,
        about TEXT,
        about_source TEXT,
        careers_url TEXT,
        ats_kind TEXT,
        ats TEXT,
        ats_checked_at TEXT,
        india INTEGER NOT NULL DEFAULT 0,
        logo_url TEXT,
        logo_source TEXT,
        logo_checked_at TEXT,
        state TEXT NOT NULL DEFAULT 'live',
        open_count INTEGER NOT NULL DEFAULT 0,
        india_count INTEGER NOT NULL DEFAULT 0,
        followers INTEGER NOT NULL DEFAULT 0,
        due_at TEXT,
        last_run TEXT,
        last_ok TEXT,
        last_error TEXT,
        error_streak INTEGER NOT NULL DEFAULT 0,
        etag TEXT,
        last_modified TEXT,
        created_at TEXT DEFAULT (datetime('now')),
        updated_at TEXT DEFAULT (datetime('now'))
      )`,
      `CREATE TABLE IF NOT EXISTS jobs_openings (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        company_id TEXT NOT NULL,
        title TEXT NOT NULL,
        title_key TEXT NOT NULL,
        field TEXT,
        level TEXT,
        type TEXT,
        workplace TEXT,
        places TEXT,
        countries TEXT,
        in_india INTEGER NOT NULL DEFAULT 0,
        remote INTEGER NOT NULL DEFAULT 0,
        city_keys TEXT,
        department TEXT,
        pay_min REAL,
        pay_max REAL,
        pay_currency TEXT,
        pay_period TEXT,
        pay_quote TEXT,
        pay_inr_min INTEGER,
        pay_inr_max INTEGER,
        exp_min REAL,
        exp_max REAL,
        exp_quote TEXT,
        posted_at TEXT,
        first_seen TEXT NOT NULL,
        last_seen TEXT NOT NULL,
        last_checked TEXT NOT NULL,
        closes_at TEXT,
        closed_at TEXT,
        status TEXT NOT NULL DEFAULT 'open',
        missing_runs INTEGER NOT NULL DEFAULT 0,
        apply_url TEXT,
        url TEXT,
        source_id TEXT NOT NULL,
        tier INTEGER NOT NULL,
        req_id TEXT,
        trust INTEGER NOT NULL DEFAULT 0,
        trust_reasons TEXT,
        review_state TEXT NOT NULL DEFAULT 'none',
        cse_reason TEXT,
        description_html TEXT,
        sections TEXT,
        skills TEXT,
        search_text TEXT,
        content_hash TEXT,
        minhash TEXT,
        is_psu INTEGER NOT NULL DEFAULT 0,
        gate_paper TEXT,
        notice TEXT,
        version INTEGER NOT NULL DEFAULT 1,
        updated_at TEXT
      )`,
      'CREATE INDEX IF NOT EXISTS idx_jobs_openings_feed ON jobs_openings(status, review_state, posted_at)',
      'CREATE INDEX IF NOT EXISTS idx_jobs_openings_company ON jobs_openings(company_id, status)',
      'CREATE INDEX IF NOT EXISTS idx_jobs_openings_india ON jobs_openings(in_india, status, posted_at)',
      'CREATE INDEX IF NOT EXISTS idx_jobs_openings_title ON jobs_openings(company_id, title_key)',
      `CREATE TABLE IF NOT EXISTS jobs_opening_sources (
        opening_id INTEGER NOT NULL,
        source_id TEXT NOT NULL,
        company_id TEXT NOT NULL,
        external_id TEXT NOT NULL,
        url TEXT,
        first_seen TEXT NOT NULL,
        last_seen TEXT NOT NULL,
        PRIMARY KEY (source_id, company_id, external_id)
      )`,
      'CREATE INDEX IF NOT EXISTS idx_jobs_os_opening ON jobs_opening_sources(opening_id)',
      `CREATE TABLE IF NOT EXISTS jobs_opening_versions (
        opening_id INTEGER NOT NULL,
        version INTEGER NOT NULL,
        changed_at TEXT NOT NULL,
        fields TEXT,
        description_html TEXT,
        PRIMARY KEY (opening_id, version)
      )`,
      `CREATE TABLE IF NOT EXISTS jobs_reports (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        opening_id INTEGER,
        company_id TEXT,
        username TEXT NOT NULL,
        reason TEXT NOT NULL,
        note TEXT,
        created_at TEXT DEFAULT (datetime('now')),
        resolved_at TEXT,
        resolved_by TEXT
      )`,
      'CREATE UNIQUE INDEX IF NOT EXISTS idx_jobs_reports_once ON jobs_reports(opening_id, username)',
      `CREATE TABLE IF NOT EXISTS jobs_pending_companies (
        source_id TEXT NOT NULL,
        name TEXT NOT NULL,
        seen INTEGER NOT NULL DEFAULT 1,
        sample_title TEXT,
        sample_url TEXT,
        decided TEXT,
        company_id TEXT,
        first_seen TEXT DEFAULT (datetime('now')),
        PRIMARY KEY (source_id, name)
      )`,
      `CREATE TABLE IF NOT EXISTS jobs_notices (
        id TEXT PRIMARY KEY,
        body_id TEXT NOT NULL,
        title TEXT NOT NULL,
        url TEXT NOT NULL,
        pdf_url TEXT,
        found_at TEXT NOT NULL,
        extracted TEXT,
        state TEXT NOT NULL DEFAULT 'new',
        opening_id INTEGER,
        decided_by TEXT,
        decided_at TEXT,
        note TEXT
      )`,
      `CREATE TABLE IF NOT EXISTS jobs_tracker (
        username TEXT NOT NULL,
        opening_id INTEGER NOT NULL,
        state TEXT NOT NULL,
        note TEXT,
        applied_at TEXT,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        history TEXT,
        PRIMARY KEY (username, opening_id)
      )`,
      'CREATE INDEX IF NOT EXISTS idx_jobs_tracker_opening ON jobs_tracker(opening_id, state)',
      `CREATE TABLE IF NOT EXISTS jobs_watch (
        body_id TEXT PRIMARY KEY,
        list_hash TEXT,
        checked_at TEXT,
        changed_at TEXT,
        last_error TEXT
      )`,
      // cache store
      `CREATE TABLE IF NOT EXISTS jobs_fetch_cache (
        key TEXT PRIMARY KEY,
        etag TEXT,
        last_modified TEXT,
        hash TEXT,
        at TEXT
      )`,
      // logs store
      `CREATE TABLE IF NOT EXISTS jobs_runs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        at TEXT NOT NULL,
        source_id TEXT,
        company_id TEXT,
        ok INTEGER NOT NULL,
        seen INTEGER,
        kept INTEGER,
        added INTEGER,
        updated INTEGER,
        closed INTEGER,
        held INTEGER,
        ms INTEGER,
        error TEXT
      )`,
      'CREATE INDEX IF NOT EXISTS idx_jobs_runs_at ON jobs_runs(at)',
    ];
    for (const s of stmts) await run(s);
    // Every role (2026-12-21): the job family and whether it is a tech role.
    const cols = new Set((await all('PRAGMA table_info(jobs_openings)')).map((c) => c.name));
    if (!cols.has('family')) await run('ALTER TABLE jobs_openings ADD COLUMN family TEXT');
    if (!cols.has('tech')) await run('ALTER TABLE jobs_openings ADD COLUMN tech INTEGER');
    // Upkeep (src/jobs/upkeep.js): suspicious-opening flags, staff's check, why it closed.
    if (!cols.has('flags')) await run('ALTER TABLE jobs_openings ADD COLUMN flags TEXT');
    if (!cols.has('flag_review')) await run('ALTER TABLE jobs_openings ADD COLUMN flag_review TEXT');
    if (!cols.has('close_reason')) await run('ALTER TABLE jobs_openings ADD COLUMN close_reason TEXT');
    // What the company published (src_hash) and which reader read it (reader_v): src/jobs/pipeline.js.
    if (!cols.has('src_hash')) await run('ALTER TABLE jobs_openings ADD COLUMN src_hash TEXT');
    if (!cols.has('reader_v')) await run('ALTER TABLE jobs_openings ADD COLUMN reader_v INTEGER');
    await run('CREATE INDEX IF NOT EXISTS idx_jobs_openings_family ON jobs_openings(status, family)');
    // The queue (src/jobs/run.js): staff priority and quiet runs per company, and its settings.
    const ccols = new Set((await all('PRAGMA table_info(jobs_companies)')).map((c) => c.name));
    if (!ccols.has('priority')) await run('ALTER TABLE jobs_companies ADD COLUMN priority INTEGER NOT NULL DEFAULT 0');
    if (!ccols.has('quiet_runs')) await run('ALTER TABLE jobs_companies ADD COLUMN quiet_runs INTEGER NOT NULL DEFAULT 0');
    await run('CREATE INDEX IF NOT EXISTS idx_jobs_companies_due ON jobs_companies(priority, due_at)');
    await run('CREATE TABLE IF NOT EXISTS jobs_settings (key TEXT PRIMARY KEY, value TEXT)');
    // The source's own "updated" time per posting: details are read again only when it changes.
    const scols = new Set((await all('PRAGMA table_info(jobs_opening_sources)')).map((c) => c.name));
    if (!scols.has('src_updated')) await run('ALTER TABLE jobs_opening_sources ADD COLUMN src_updated TEXT');
  })().catch((e) => {
    ready = null;
    throw e;
  });
  return ready;
}

module.exports = { ensureJobsSchema };
