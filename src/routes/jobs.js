/*
  Jobs: the Career area's API (docs/jobs/README.md §14).

  Public (anyone may read openings; nothing personal is in them):
    GET  /api/jobs/openings?…filters      → { total, items, facets, filters }
    GET  /api/jobs/openings/:id           → { opening, company, sources, versions, similar, tracker? }
    GET  /api/jobs/companies?q&where      → { items }
    GET  /api/jobs/companies/:id          → { company, openings, timeline }
    GET  /api/jobs/stats                  → { openings, india, companies, lastRun, sources }
    GET  /api/jobs/logo/:companyId        → the company's icon (our copy) | 404
    GET  /api/jobs/admin/check            → openings flagged for a check (staff)
    POST /api/jobs/admin/check/:id        { decision: keep | remove }
    GET  /api/jobs/admin/fetch            → the fetcher's state: queue, running, pass, last hour (staff)
    POST /api/jobs/admin/fetch            { action: all | source(kind) | company(companyId) | pause | resume | settings }
    GET  /api/jobs/admin/logos            → logo coverage (staff)
    POST /api/jobs/admin/companies/:id/logo   (image bytes) → staff logo saved in the database
    DELETE /api/jobs/admin/companies/:id/logo → back to automatic logos
    GET  /api/jobs/admin/edits            → staff corrections
    GET  /api/jobs/admin/openings/:id/edit → the editor's form
    POST /api/jobs/admin/openings/:id/edit[/preview] { fields, note } | { action: 'restore' }
    POST /api/jobs/admin/logos/prefetch   → fetch missing logos now (staff)

  Signed in:
    GET    /api/jobs/me/tracker           → { items }
    PUT    /api/jobs/me/tracker/:id       { state, note?, next? } → { item }
    DELETE /api/jobs/me/tracker/:id       → { ok }
    GET    /api/jobs/me                   → { searches, skills } (src/jobs/member.js)
    POST   /api/jobs/me/searches          { name, query, alert? } → { search }
    PATCH  /api/jobs/me/searches/:id      { name?, alert?, seen? } → { ok }
    DELETE /api/jobs/me/searches/:id      → { ok }
    PUT    /api/jobs/me/skills            { skills: [id] } → { skills }
    GET    /api/jobs/me/skill-list        → { groups, skills } for the picker
    POST   /api/jobs/openings/:id/report  { reason, note? } → { ok }

  Staff with jobs.manage (Admin → Jobs):
    GET  /api/jobs/admin/overview         → sources, company health, last runs, queue sizes
    POST /api/jobs/admin/sources/:id      { enabled } → { ok }
    POST /api/jobs/admin/companies/:id    { state } | { run: true } → { ok, result? }
    GET  /api/jobs/admin/review           → openings held (CSE unsure, low trust)
    POST /api/jobs/admin/review/:id       { decision: 'approve'|'reject' } → { ok }
    GET  /api/jobs/admin/pending          → board companies not yet confirmed
    POST /api/jobs/admin/pending          { source, name, decision, companyId? } → { ok }
    GET  /api/jobs/admin/reports          → open reports
    POST /api/jobs/admin/reports/:id      { action: 'resolve'|'close-opening' } → { ok }
    GET  /api/jobs/admin/notices?state    → PSU and government notices waiting (or decided), with each body's watch state
    POST /api/jobs/admin/notices/run      → read every body's notices page now
    POST /api/jobs/admin/notices/:id      { decision, title?, closesAt? } → { ok, openingId? }
*/
'use strict';

const express = require('express');
const fs = require('fs');
const { run, get, all } = require('../db');
const { requireAuthenticatedUser, getSessionUser } = require('../middleware/auth');
const { can } = require('../authz/permissions');
const { ensureJobsSchema } = require('../jobs/schema');
const feed = require('../jobs/feed');
const { FIELD_LABELS } = require('../jobs/cse');
const { SECTIONS } = require('../jobs/text');

const TRACK_STATES = ['saved', 'applied', 'assessment', 'interview', 'offer', 'joined', 'rejected', 'withdrawn'];
const REPORT_REASONS = ['closed', 'wrong-details', 'not-cse', 'fake', 'duplicate', 'other'];

const idParam = (v) => {
  const n = Number(String(v || '').split('-')[0]);
  return Number.isInteger(n) && n > 0 ? n : null;
};
const companyIdOk = (s) => /^[a-z0-9-]{1,80}$/.test(String(s || ''));
const parseJson = (s, d) => {
  try { return JSON.parse(s); } catch { return d; }
};

// Names that read like recruitment agencies or consultancies posting for an
// unnamed client: kept out of "Confirm all" (a person checks them).
const AGENCY = /\b(placements?|staffing|manpower|recruit(ment|ers?|ing)|consultants|hr (solutions|services|consultancy)|talent (solutions|acquisition)|hiring for|jobs? (consultancy|hub|portal))\b/i;

function limiter(max, windowMs, keyOf) {
  const hits = new Map();
  return (req, res, next) => {
    const key = keyOf(req);
    const now = Date.now();
    let h = hits.get(key);
    if (!h || now - h.start >= windowMs) {
      h = { start: now, n: 0 };
      hits.set(key, h);
      if (hits.size > 20000) for (const [k, v] of hits) if (now - v.start >= windowMs) hits.delete(k);
    }
    if (++h.n > max) return res.status(429).json({ error: 'Too many requests. Wait a minute and try again.' });
    next();
  };
}

/**
 * Up to four more at the same company and up to five like it elsewhere (same
 * field, closest level, most skills in common), so a big employer never
 * crowds out the rest.
 */
function similarTo(rows, o) {
  const skills = new Set(parseJson(o.skills, []).map((s) => s.id));
  const same = [];
  const like = [];
  for (const r of rows) {
    if (r.id === o.id) continue;
    const shared = r.skills.reduce((n, s) => n + (skills.has(s.id) ? 1 : 0), 0);
    const score = shared + (r.level === o.level ? 3 : 0) + (r.type === o.type ? 1 : 0);
    if (r.company_id === o.company_id) same.push([score, r]);
    else if (r.field === o.field && r.in_india === o.in_india && (r.level === o.level || shared >= 2)) like.push([score, r]);
  }
  const top = (list, n) => list.sort((a, b) => b[0] - a[0] || b[1].when - a[1].when).slice(0, n).map((x) => feed.card(x[1]));
  // One per company among the ones like it.
  const seen = new Set();
  const spread = like.sort((a, b) => b[0] - a[0] || b[1].when - a[1].when).filter(([, r]) => !seen.has(r.company_id) && seen.add(r.company_id));
  return [...top(same, 4), ...top(spread, 5)];
}

function createJobsRouter({ runCompany = (...a) => require('../jobs/run').runCompany(...a) } = {}) {
  const router = express.Router();
  const ready = (req, res, next) => ensureJobsSchema().then(() => next(), next);
  const readLimit = limiter(240, 60e3, (req) => getSessionUser(req)?.username || req.ip);
  const suggestLimit = limiter(300, 60e3, (req) => getSessionUser(req)?.username || req.ip);
  const logoLimit = limiter(600, 60e3, (req) => req.ip);
  const writeLimit = limiter(60, 60e3, (req) => req.sessionUser?.username || getSessionUser(req)?.username || req.ip);
  const staff = (req, res, next) => (getSessionUser(req)?.username && can(req, 'jobs.manage') ? next() : res.status(404).json({ error: 'Not found' }));
  const auth = (req, res, next) => requireAuthenticatedUser(req, res, () => {
    req.sessionUser = getSessionUser(req);
    next();
  });

  router.use('/api/jobs', ready);

  /* ── Feed ─────────────────────────────────────────────────────────────── */

  router.get('/api/jobs/openings', readLimit, async (req, res, next) => {
    try {
      const out = await feed.search(req.query, { limit: req.query.limit, offset: req.query.offset, withFacets: req.query.facets !== '0' });
      res.set('Cache-Control', 'no-store');
      res.json(out);
    } catch (e) { next(e); }
  });

  // While someone types: roles, skills, companies, cities and (for the site search) openings.
  router.get('/api/jobs/suggest', suggestLimit, async (req, res, next) => {
    try {
      const out = await require('../jobs/suggest').suggest(req.query.q, { openings: Number(req.query.openings) || 0 });
      res.set('Cache-Control', 'private, max-age=60');
      res.json(out);
    } catch (e) { next(e); }
  });

  router.get('/api/jobs/stats', readLimit, async (req, res, next) => {
    try {
      const { rows } = await feed.index();
      const india = rows.filter((r) => feed.matches(r, feed.parseFilters({}))).length;
      const companies = new Set(rows.map((r) => r.company_id)).size;
      const last = await get("SELECT MAX(last_ok) AS at FROM jobs_companies");
      const week = rows.filter((r) => r.seen >= Date.now() - 7 * 86400e3).length;
      res.json({ openings: rows.length, india, companies, newThisWeek: week, lastRun: last?.at || null });
    } catch (e) { next(e); }
  });

  /* ── One opening ──────────────────────────────────────────────────────── */

  router.get('/api/jobs/openings/:id', readLimit, async (req, res, next) => {
    try {
      const id = idParam(req.params.id);
      if (!id) return res.status(404).json({ error: 'Not found' });
      const o = await get('SELECT * FROM jobs_openings WHERE id = ?', [id]);
      const me = getSessionUser(req)?.username;
      const isStaff = me && can(req, 'jobs.manage');
      if (!o || (!['none', 'approved'].includes(o.review_state) && !isStaff)) return res.status(404).json({ error: 'Not found' });
      const company = await get('SELECT id, name, domain, kind, hq, about, careers_url, open_count, india_count FROM jobs_companies WHERE id = ?', [o.company_id]);
      const sourceRows = await all(
        `SELECT s.source_id, s.url, s.first_seen, s.last_seen, j.label, j.tier, j.credit_text, j.credit_url
           FROM jobs_opening_sources s LEFT JOIN jobs_sources j ON j.id = s.source_id WHERE s.opening_id = ? ORDER BY j.tier`,
        [id],
      );
      const versions = await all('SELECT version, changed_at, fields FROM jobs_opening_versions WHERE opening_id = ? ORDER BY version DESC LIMIT 20', [id]);
      // Similar: same company first, then same field and level in the feed.
      const { rows } = await feed.index();
      const similar = similarTo(rows, o);
      let tracker = null;
      let applied = null;
      if (me) tracker = await get('SELECT state, note, applied_at, updated_at FROM jobs_tracker WHERE username = ? AND opening_id = ?', [me, id]);
      // "Applied through Nexora" count only at 5 or more (§10: no small numbers that identify people).
      const n = await get("SELECT COUNT(*) AS n FROM jobs_tracker WHERE opening_id = ? AND state NOT IN ('saved')", [id]);
      if ((n?.n || 0) >= 5) applied = n.n;
      res.set('Cache-Control', 'no-store');
      res.json({
        opening: {
          id: o.id,
          title: o.title,
          status: o.status,
          closedAt: o.closed_at,
          field: o.field,
          fieldLabel: FIELD_LABELS[o.field] || null,
          family: o.family || null,
          familyLabel: o.family ? require('../jobs/families').FAMILY_LABELS[o.family] || null : null,
          level: o.level,
          levelLabel: feed.LEVEL_LABELS[o.level] || null,
          type: o.type,
          typeLabel: feed.TYPE_LABELS[o.type] || null,
          workplace: o.workplace,
          places: parseJson(o.places, []),
          department: o.department,
          pay: o.pay_min != null || o.pay_max != null ? { min: o.pay_min, max: o.pay_max, currency: o.pay_currency, period: o.pay_period, quote: o.pay_quote, text: feed.payText(o) } : null,
          exp: o.exp_min != null ? { min: o.exp_min, max: o.exp_max, quote: o.exp_quote } : null,
          postedAt: o.posted_at,
          firstSeen: o.first_seen,
          lastSeen: o.last_seen,
          lastChecked: o.last_checked,
          closesAt: o.closes_at,
          applyUrl: o.apply_url,
          url: o.url,
          reqId: o.req_id,
          trust: o.trust,
          trustReasons: parseJson(o.trust_reasons, []),
          reviewState: isStaff ? o.review_state : undefined,
          cseReason: isStaff ? o.cse_reason : undefined,
          sections: parseJson(o.sections, []),
          sectionOrder: SECTIONS.map(([sid, title]) => ({ id: sid, title })),
          html: o.description_html,
          // Where Nexora teaches it, when it does (content/jobs/skill-learn.json).
          skills: parseJson(o.skills, []).map((x) => ({ ...x, learn: require('../jobs/member').learnFor(x.id) })),
          version: o.version,
          appliedCount: applied,
        },
        company,
        sources: sourceRows.map((s) => ({ id: s.source_id, label: s.label || s.source_id, tier: s.tier, url: s.url, firstSeen: s.first_seen, lastSeen: s.last_seen, credit: s.credit_text ? { text: s.credit_text, url: s.credit_url } : null })),
        versions: versions.map((v) => ({ version: v.version, changedAt: v.changed_at, fields: parseJson(v.fields, {}) })),
        similar,
        tracker,
      });
    } catch (e) { next(e); }
  });

  /* ── Companies ────────────────────────────────────────────────────────── */

  router.get('/api/jobs/companies', readLimit, async (req, res, next) => {
    try {
      const { rows } = await feed.index();
      const f = feed.parseFilters({ where: req.query.where || 'india' });
      const counts = new Map();
      const indiaCounts = new Map();
      const weekCounts = new Map(); // openings Nexora first saw in the last 7 days
      const weekAgo = Date.now() - 7 * 86400e3;
      for (const r of rows) {
        counts.set(r.company_id, (counts.get(r.company_id) || 0) + 1);
        if (r.seen >= weekAgo) weekCounts.set(r.company_id, (weekCounts.get(r.company_id) || 0) + 1);
        if (feed.matches(r, f)) indiaCounts.set(r.company_id, (indiaCounts.get(r.company_id) || 0) + 1);
      }
      const q = String(req.query.q || '').trim().toLowerCase().slice(0, 80);
      const list = await all("SELECT id, name, domain, kind, ats_kind, state, last_ok FROM jobs_companies WHERE state IN ('live','broken') ORDER BY name");
      const items = list
        .filter((c) => !q || c.name.toLowerCase().includes(q) || String(c.domain || '').includes(q))
        .map((c) => ({ id: c.id, name: c.name, domain: c.domain, kind: c.kind, open: counts.get(c.id) || 0, here: indiaCounts.get(c.id) || 0, week: weekCounts.get(c.id) || 0, checkedAt: c.last_ok }));
      res.json({ items, total: items.length });
    } catch (e) { next(e); }
  });

  router.get('/api/jobs/companies/:id', readLimit, async (req, res, next) => {
    try {
      if (!companyIdOk(req.params.id)) return res.status(404).json({ error: 'Not found' });
      const c = await get("SELECT id, name, domain, kind, hq, about, careers_url, ats_kind, state, last_ok, open_count, india_count FROM jobs_companies WHERE id = ? AND state <> 'hidden'", [req.params.id]);
      if (!c) return res.status(404).json({ error: 'Not found' });
      const { rows } = await feed.index();
      const mine = rows.filter((r) => r.company_id === c.id).sort((a, b) => b.when - a.when);
      // The page reads its list from /openings?company=…; the first ones come along so it draws at once.
      const openings = mine.slice(0, 30).map(feed.card);
      const inIndia = feed.parseFilters({});
      // Hiring timeline (§13.6): openings we first saw, by month, from our own records only.
      const timeline = await all(
        `SELECT substr(first_seen, 1, 7) AS month, COUNT(*) AS opened, SUM(CASE WHEN in_india = 1 THEN 1 ELSE 0 END) AS india
           FROM jobs_openings WHERE company_id = ? AND review_state IN ('none','approved') GROUP BY month ORDER BY month`,
        [c.id],
      );
      const closedRecent = await get("SELECT COUNT(*) AS n FROM jobs_openings WHERE company_id = ? AND status = 'closed' AND closed_at >= ?", [c.id, new Date(Date.now() - 30 * 86400e3).toISOString()]);
      const ages = mine.map((r) => (Date.now() - r.when) / 86400e3).filter(Number.isFinite).sort((a, b) => a - b);
      res.json({
        company: { ...c, checkedAt: c.last_ok },
        openings,
        timeline,
        facts: {
          open: mine.length,
          india: mine.filter((r) => feed.matches(r, inIndia)).length,
          closedLast30: closedRecent?.n || 0,
          medianAgeDays: ages.length ? Math.round(ages[Math.floor(ages.length / 2)]) : null,
          since: timeline[0]?.month || null,
        },
      });
    } catch (e) { next(e); }
  });

  router.get('/api/jobs/logo/:id', logoLimit, async (req, res, next) => {
    try {
      if (!companyIdOk(req.params.id)) return res.status(404).end();
      const c = await get('SELECT id, domain FROM jobs_companies WHERE id = ?', [req.params.id]);
      if (!c) return res.status(404).end();
      const logo = await require('../jobs/logo').logoFor(c);
      if (!logo) {
        // No logo yet: 204, so the page draws the initials without a failed request in the console.
        res.set('Cache-Control', 'public, max-age=86400');
        return res.status(204).end();
      }
      res.set({
        'Content-Type': logo.type,
        'Cache-Control': 'public, max-age=86400, stale-while-revalidate=604800',
        'X-Content-Type-Options': 'nosniff',
        'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; sandbox",
        'Cross-Origin-Resource-Policy': 'same-origin',
      });
      fs.createReadStream(logo.file).on('error', () => res.status(404).end()).pipe(res);
    } catch (e) { next(e); }
  });

  /* ── My tracker ───────────────────────────────────────────────────────── */

  router.get('/api/jobs/me/tracker', auth, async (req, res, next) => {
    try {
      const K = require('../jobs/keys');
      await K.ensureTrackerColumns();
      const saved = await all(
        `SELECT opening_id, state, note, applied_at, created_at, updated_at, history, opening_key, title_snap, company_snap, next_at, next_what
           FROM jobs_tracker WHERE username = ? ORDER BY updated_at DESC`,
        [req.sessionUser.username],
      );
      const cols = 'id, title, company_id, status, closes_at, apply_url, places, posted_at, first_seen';
      let openings = await K.openingsByIds(saved.map((t) => t.opening_id), cols);
      // A row whose opening is not there (the local jobs file was rebuilt) finds it again by its lasting key.
      for (const t of saved) {
        if (openings.has(Number(t.opening_id)) || !t.opening_key) continue;
        const now = await K.idOfKey(t.opening_key);
        if (now && now !== Number(t.opening_id)) {
          await run('UPDATE jobs_tracker SET opening_id = ? WHERE username = ? AND opening_id = ?', [now, req.sessionUser.username, t.opening_id]).catch(() => {});
          t.opening_id = now;
          openings = new Map([...openings, ...(await K.openingsByIds([now], cols))]);
        }
      }
      const rows = saved.map((t) => {
        const o = openings.get(Number(t.opening_id));
        // Gone for good: shown from the snapshot, as closed.
        return o
          ? { ...t, ...o, opening_id: t.opening_id }
          : { ...t, title: t.title_snap || 'An opening no longer listed', company_id: t.company_snap || null, status: 'closed', closes_at: null, apply_url: null, places: '[]' };
      });
      const companies = new Map((await all('SELECT id, name, domain FROM jobs_companies')).map((c) => [c.id, c]));
      res.set('Cache-Control', 'no-store');
      res.json({
        items: rows.map((r) => ({
          id: r.opening_id,
          state: r.state,
          note: r.note,
          appliedAt: r.applied_at,
          createdAt: r.created_at,
          updatedAt: r.updated_at,
          history: parseJson(r.history, []),
          next: r.next_at || r.next_what ? { at: r.next_at, what: r.next_what } : null,
          title: r.title,
          company: companies.get(r.company_id) || { id: r.company_id || '', name: r.company_id || 'Unknown company' },
          status: r.status,
          closesAt: r.closes_at,
          applyUrl: r.apply_url,
          places: parseJson(r.places, []).slice(0, 3).map((p) => p.city || p.text),
        })),
        states: TRACK_STATES,
      });
    } catch (e) { next(e); }
  });

  router.put('/api/jobs/me/tracker/:id', auth, writeLimit, express.json({ limit: '8kb' }), async (req, res, next) => {
    try {
      const id = idParam(req.params.id);
      const state = String(req.body?.state || '');
      if (!id || !TRACK_STATES.includes(state)) return res.status(400).json({ error: 'Choose a valid state.' });
      const note = req.body?.note == null ? null : String(req.body.note).slice(0, 2000);
      const o = await get("SELECT id, title, company_id FROM jobs_openings WHERE id = ? AND review_state IN ('none','approved')", [id]);
      if (!o) return res.status(404).json({ error: 'Not found' });
      const K = require('../jobs/keys');
      await K.ensureTrackerColumns();
      const key = await K.keyOf(id);
      const me = req.sessionUser.username;
      const at = new Date().toISOString();
      // The next step ("Online test", a day): kept unless sent; null clears it.
      let next;
      if (req.body?.next !== undefined) {
        const n = req.body.next || {};
        if (n.at && !/^\d{4}-\d\d-\d\d$/.test(String(n.at))) return res.status(400).json({ error: 'Choose a valid day.' });
        next = { at: n.at ? String(n.at) : null, what: n.what ? String(n.what).trim().slice(0, 120) || null : null };
      }
      const prev = await get('SELECT state, history, applied_at FROM jobs_tracker WHERE username = ? AND opening_id = ?', [me, id]);
      const history = parseJson(prev?.history, []);
      if (!prev || prev.state !== state) history.push({ state, at });
      const appliedAt = prev?.applied_at || (state !== 'saved' ? at : null);
      await run(
        `INSERT INTO jobs_tracker (username, opening_id, state, note, applied_at, created_at, updated_at, history, opening_key, title_snap, company_snap) VALUES (?,?,?,?,?,?,?,?,?,?,?)
         ON CONFLICT(username, opening_id) DO UPDATE SET state = excluded.state, note = COALESCE(excluded.note, jobs_tracker.note), applied_at = excluded.applied_at, updated_at = excluded.updated_at, history = excluded.history,
           opening_key = COALESCE(excluded.opening_key, jobs_tracker.opening_key), title_snap = excluded.title_snap, company_snap = excluded.company_snap`,
        [me, id, state, note, appliedAt, at, at, JSON.stringify(history.slice(-30)), key, String(o.title || '').slice(0, 200), o.company_id],
      );
      if (next) await run('UPDATE jobs_tracker SET next_at = ?, next_what = ? WHERE username = ? AND opening_id = ?', [next.at, next.what, me, id]);
      res.json({ item: { id, state, note, appliedAt, updatedAt: at, history } });
    } catch (e) { next(e); }
  });

  router.delete('/api/jobs/me/tracker/:id', auth, writeLimit, async (req, res, next) => {
    try {
      const id = idParam(req.params.id);
      if (!id) return res.status(404).json({ error: 'Not found' });
      await run('DELETE FROM jobs_tracker WHERE username = ? AND opening_id = ?', [req.sessionUser.username, id]);
      res.json({ ok: true });
    } catch (e) { next(e); }
  });

  /* ── Saved searches and skills (src/jobs/member.js) ───────────────────── */

  const M = () => require('../jobs/member');
  const mine = (fn) => async (req, res, next) => {
    try {
      const out = await fn(req.sessionUser.username, req);
      res.set('Cache-Control', 'no-store');
      res.json(out || { ok: true });
    } catch (e) {
      if (e.status) return res.status(e.status).json({ error: e.message });
      next(e);
    }
  };
  const small = express.json({ limit: '8kb' });
  router.get('/api/jobs/me', auth, readLimit, mine(async (me) => ({ searches: await M().searches(me), skills: await M().skillsOf(me), weekly: await M().weeklyOf(me) })));
  router.get('/api/jobs/me/skill-list', auth, readLimit, mine(async () => M().skillList()));
  router.put('/api/jobs/me/skills', auth, writeLimit, small, mine(async (me, req) => ({ skills: await M().setSkills(me, req.body?.skills, req.body?.weekly), weekly: await M().weeklyOf(me) })));
  router.post('/api/jobs/me/searches', auth, writeLimit, small, mine(async (me, req) => ({ search: await M().addSearch(me, req.body) })));
  router.patch('/api/jobs/me/searches/:id', auth, writeLimit, small, mine((me, req) => M().changeSearch(me, Number(req.params.id) || 0, req.body)));
  router.delete('/api/jobs/me/searches/:id', auth, writeLimit, mine((me, req) => M().removeSearch(me, Number(req.params.id) || 0)));

  router.post('/api/jobs/openings/:id/report', auth, writeLimit, express.json({ limit: '8kb' }), async (req, res, next) => {
    try {
      const id = idParam(req.params.id);
      const reason = String(req.body?.reason || '');
      if (!id || !REPORT_REASONS.includes(reason)) return res.status(400).json({ error: 'Choose a reason.' });
      const o = await get('SELECT id, company_id FROM jobs_openings WHERE id = ?', [id]);
      if (!o) return res.status(404).json({ error: 'Not found' });
      await run(
        'INSERT INTO jobs_reports (opening_id, company_id, username, reason, note) VALUES (?,?,?,?,?) ON CONFLICT(opening_id, username) DO UPDATE SET reason = excluded.reason, note = excluded.note, resolved_at = NULL',
        [id, o.company_id, req.sessionUser.username, reason, req.body?.note ? String(req.body.note).slice(0, 1000) : null],
      );
      res.json({ ok: true });
    } catch (e) { next(e); }
  });

  /* ── Admin → Jobs ─────────────────────────────────────────────────────── */

  const audit = (req, action, target, after) => run(
    'INSERT INTO audit_log(actor, actor_role, action, target_type, target, before, after, ip, created_at) VALUES(?,?,?,?,?,?,?,?,?)',
    [getSessionUser(req)?.username, getSessionUser(req)?.role || null, action, 'jobs', String(target), null, after ? JSON.stringify(after).slice(0, 2000) : null, req.ip, new Date().toISOString()],
  ).catch(() => {});

  router.get('/api/jobs/admin/overview', staff, async (req, res, next) => {
    try {
      const sources = await all('SELECT * FROM jobs_sources ORDER BY tier, id');
      const companies = await all('SELECT id, name, domain, ats_kind, state, logo_source, logo_checked_at, last_run, last_ok, last_error, error_streak, open_count, india_count, due_at FROM jobs_companies ORDER BY error_streak DESC, name');
      const runs = await all('SELECT * FROM jobs_runs ORDER BY id DESC LIMIT 60');
      const queue = await get("SELECT SUM(review_state = 'cse') AS cse, SUM(review_state = 'trust') AS trust FROM jobs_openings WHERE status = 'open'");
      const pending = await get("SELECT COUNT(*) AS n FROM jobs_pending_companies WHERE decided IS NULL");
      const reports = await get('SELECT COUNT(*) AS n FROM jobs_reports WHERE resolved_at IS NULL');
      const totals = await get("SELECT COUNT(*) AS open, SUM(in_india) AS india FROM jobs_openings WHERE status = 'open' AND review_state IN ('none','approved')");
      // has_logo: a logo staff uploaded, one kept in the repository, or one fetched (src/jobs/logo.js).
      const { localLogo } = require('../jobs/logo');
      for (const c of companies) c.has_logo = ['staff', 'site', 'wikidata', 'simple-icons', 'repo'].includes(c.logo_source) || !!localLogo(c) ? 1 : 0;
      const check = await require('../jobs/upkeep').flaggedCount();
      res.json({ sources, companies, runs, queue, pending: pending?.n || 0, reports: reports?.n || 0, check, totals });
    } catch (e) { next(e); }
  });

  router.post('/api/jobs/admin/sources/:id', staff, express.json({ limit: '4kb' }), async (req, res, next) => {
    try {
      const src = await get('SELECT id FROM jobs_sources WHERE id = ?', [req.params.id]);
      if (!src) return res.status(404).json({ error: 'Not found' });
      const enabled = req.body?.enabled ? 1 : 0;
      await run('UPDATE jobs_sources SET enabled = ?, updated_by = ?, updated_at = ? WHERE id = ?', [enabled, getSessionUser(req).username, new Date().toISOString(), src.id]);
      await audit(req, 'jobs.source', src.id, { enabled });
      res.json({ ok: true });
    } catch (e) { next(e); }
  });

  // Keys for the boards that need one (Adzuna, Jooble): sealed, last four only.
  router.get('/api/jobs/admin/boardkeys', staff, async (req, res, next) => {
    try { res.json({ boards: await require('../jobs/boardkeys').view() }); } catch (e) { next(e); }
  });
  router.post('/api/jobs/admin/boardkeys', staff, writeLimit, express.json({ limit: '4kb' }), async (req, res, next) => {
    try {
      const boards = await require('../jobs/boardkeys').save(req.body || {}, getSessionUser(req).username);
      // A board with its keys saved is switched on and read at the next tick.
      if (!req.body?.remove && boards[req.body.board]?.ready) {
        await run('UPDATE jobs_sources SET enabled = 1, last_run = NULL, updated_by = ?, updated_at = ? WHERE id = ?', [getSessionUser(req).username, new Date().toISOString(), req.body.board]);
      }
      await audit(req, 'jobs.boardkeys', String(req.body?.board || ''), { removed: !!req.body?.remove });
      res.json({ boards });
    } catch (e) {
      if (e.status) return res.status(e.status).json({ error: e.message });
      next(e);
    }
  });

  router.post('/api/jobs/admin/companies/:id', staff, express.json({ limit: '4kb' }), async (req, res, next) => {
    try {
      if (!companyIdOk(req.params.id)) return res.status(404).json({ error: 'Not found' });
      const c = await get('SELECT * FROM jobs_companies WHERE id = ?', [req.params.id]);
      if (!c) return res.status(404).json({ error: 'Not found' });
      if (req.body?.run) {
        const result = await runCompany(c);
        feed.invalidate(true);
        await audit(req, 'jobs.company.run', c.id, { seen: result.seen, added: result.added });
        return res.json({ ok: true, result });
      }
      const state = String(req.body?.state || '');
      if (!['live', 'hidden'].includes(state)) return res.status(400).json({ error: 'Choose live or hidden.' });
      await run('UPDATE jobs_companies SET state = ?, updated_at = ? WHERE id = ?', [state, new Date().toISOString(), c.id]);
      // Also kept in core, so a rebuilt local jobs file keeps staff's choice (src/jobs/run.js syncRegistry).
      await require('../jobs/run').rememberCompanyState(c.id, state, who(req));
      feed.invalidate(true);
      await audit(req, 'jobs.company.state', c.id, { state });
      res.json({ ok: true });
    } catch (e) { next(e); }
  });

  // A logo staff chose for a company: saved in the database under that company
  // and shown instead of any fetched one (src/jobs/logo.js).
  router.post('/api/jobs/admin/companies/:id/logo', staff, express.raw({ type: () => true, limit: '320kb' }), async (req, res, next) => {
    try {
      if (!companyIdOk(req.params.id)) return res.status(404).json({ error: 'Not found' });
      const r = await require('../jobs/logo').saveStaffLogo(req.params.id, req.body);
      if (r.error) return res.status(400).json({ error: r.error });
      await audit(req, 'jobs.company.logo', req.params.id, { type: r.type, bytes: req.body.length });
      res.json({ ok: true, at: r.at });
    } catch (e) { next(e); }
  });
  router.delete('/api/jobs/admin/companies/:id/logo', staff, async (req, res, next) => {
    try {
      if (!companyIdOk(req.params.id)) return res.status(404).json({ error: 'Not found' });
      const r = await require('../jobs/logo').removeStaffLogo(req.params.id);
      if (r.error) return res.status(400).json({ error: r.error });
      await audit(req, 'jobs.company.logo.remove', req.params.id);
      res.json({ ok: true });
    } catch (e) { next(e); }
  });

  // Staff corrections of an opening (src/jobs/edit.js): any opening, from a
  // feed or added by hand; the company's version is kept and can be restored.
  const E = () => require('../jobs/edit');
  const openingIdOk = (v) => /^\d{1,12}$/.test(String(v));
  router.get('/api/jobs/admin/edits', staff, async (req, res, next) => {
    try { res.json({ edits: await E().list(), types: require('../jobs/manual').TYPES }); } catch (e) { next(e); }
  });
  router.get('/api/jobs/admin/openings/:id/edit', staff, async (req, res, next) => {
    try {
      if (!openingIdOk(req.params.id)) return res.status(404).json({ error: 'Not found' });
      const d = await E().load(Number(req.params.id));
      if (!d) return res.status(404).json({ error: 'Not found' });
      res.json({ ...d, types: require('../jobs/manual').TYPES });
    } catch (e) { next(e); }
  });
  router.post('/api/jobs/admin/openings/:id/edit/preview', staff, express.json({ limit: '96kb' }), async (req, res, next) => {
    try {
      if (!openingIdOk(req.params.id)) return res.status(404).json({ error: 'Not found' });
      const r = await E().preview(Number(req.params.id), req.body || {});
      res.status(r.ok ? 200 : 400).json(r);
    } catch (e) { next(e); }
  });
  router.post('/api/jobs/admin/openings/:id/edit', staff, express.json({ limit: '96kb' }), async (req, res, next) => {
    try {
      if (!openingIdOk(req.params.id)) return res.status(404).json({ error: 'Not found' });
      const id = Number(req.params.id);
      if (req.body?.action === 'restore') {
        const r = await E().restore(id, who(req));
        if (!r.ok) return res.status(400).json(r);
        await audit(req, 'jobs.opening.restore', String(id));
        return res.json(r);
      }
      const r = await E().save(id, req.body || {}, who(req));
      if (!r.ok) return res.status(400).json(r);
      await audit(req, 'jobs.opening.edit', String(id), { changed: r.changed });
      res.json(r);
    } catch (e) { next(e); }
  });

  router.get('/api/jobs/admin/review', staff, async (req, res, next) => {
    try {
      const rows = await all(
        `SELECT o.id, o.title, o.company_id, c.name AS company, o.review_state, o.cse_reason, o.trust, o.trust_reasons, o.department, o.apply_url, o.first_seen
           FROM jobs_openings o LEFT JOIN jobs_companies c ON c.id = o.company_id
          WHERE o.status = 'open' AND o.review_state IN ('cse','trust') ORDER BY o.first_seen DESC LIMIT 300`,
      );
      res.json({ items: rows.map((r) => ({ ...r, trust_reasons: parseJson(r.trust_reasons, []) })) });
    } catch (e) { next(e); }
  });

  router.post('/api/jobs/admin/review/:id', staff, express.json({ limit: '4kb' }), async (req, res, next) => {
    try {
      const id = idParam(req.params.id);
      const d = req.body?.decision;
      if (!id || !['approve', 'reject'].includes(d)) return res.status(400).json({ error: 'Choose approve or reject.' });
      await run('UPDATE jobs_openings SET review_state = ? WHERE id = ?', [d === 'approve' ? 'approved' : 'rejected', id]);
      feed.invalidate(true);
      await audit(req, `jobs.review.${d}`, id);
      res.json({ ok: true });
    } catch (e) { next(e); }
  });

  router.get('/api/jobs/admin/pending', staff, async (req, res, next) => {
    try {
      res.json({ items: await all('SELECT * FROM jobs_pending_companies WHERE decided IS NULL ORDER BY seen DESC LIMIT 300') });
    } catch (e) { next(e); }
  });

  // Confirm every waiting company one board named, at once (staff still
  // decide: §5.8 rule 5). Names that read like recruitment agencies are left
  // for a person to look at; companies get no website, so they show initials.
  router.post('/api/jobs/admin/pending/bulk', staff, writeLimit, express.json({ limit: '4kb' }), async (req, res, next) => {
    try {
      const source = String(req.body?.source || '');
      const rows = await all('SELECT * FROM jobs_pending_companies WHERE source_id = ? AND decided IS NULL', [source]);
      const at = new Date().toISOString();
      let approved = 0;
      let left = 0;
      for (const row of rows) {
        if (AGENCY.test(row.name) || !row.name.trim()) { left++; continue; }
        const base = row.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || `c-${Date.now()}`;
        // Never join another company that happens to share the id.
        const same = await get('SELECT id, name FROM jobs_companies WHERE id = ?', [base]);
        const companyId = !same || require('../jobs/run').normName(same.name) === require('../jobs/run').normName(row.name) ? base : `${base}-${source}`.slice(0, 70);
        await run("INSERT OR IGNORE INTO jobs_companies (id, name, domain, ats_kind, ats, state, created_at, updated_at) VALUES (?,?,NULL,'','[]','live',?,?)", [companyId, row.name, at, at]);
        await run("UPDATE jobs_pending_companies SET decided = 'approved', company_id = ? WHERE source_id = ? AND name = ?", [companyId, row.source_id, row.name]);
        approved++;
      }
      if (approved) await run('UPDATE jobs_sources SET last_run = NULL WHERE id = ?', [source]);
      await audit(req, 'jobs.pending.bulk', source, { approved, left });
      res.json({ approved, left });
    } catch (e) { next(e); }
  });

  router.post('/api/jobs/admin/pending', staff, express.json({ limit: '4kb' }), async (req, res, next) => {
    try {
      const { source, name, decision } = req.body || {};
      const row = await get('SELECT * FROM jobs_pending_companies WHERE source_id = ? AND name = ?', [String(source || ''), String(name || '')]);
      if (!row) return res.status(404).json({ error: 'Not found' });
      if (decision === 'reject') {
        await run("UPDATE jobs_pending_companies SET decided = 'rejected' WHERE source_id = ? AND name = ?", [row.source_id, row.name]);
      } else if (decision === 'approve') {
        // Confirmed as a company we already know, or as a new company with its domain.
        let companyId = req.body.companyId ? String(req.body.companyId) : null;
        if (companyId && !(await get('SELECT id FROM jobs_companies WHERE id = ?', [companyId]))) return res.status(400).json({ error: 'No such company.' });
        if (!companyId) {
          const domain = String(req.body.domain || '').toLowerCase().trim();
          if (!/^[a-z0-9.-]+\.[a-z]{2,}$/.test(domain)) return res.status(400).json({ error: "Give the company's website domain." });
          companyId = row.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || `c-${Date.now()}`;
          const at = new Date().toISOString();
          await run("INSERT OR IGNORE INTO jobs_companies (id, name, domain, ats_kind, ats, state, created_at, updated_at) VALUES (?,?,?,?,?,'live',?,?)", [companyId, row.name, domain, '', '[]', at, at]);
        }
        await run("UPDATE jobs_pending_companies SET decided = 'approved', company_id = ? WHERE source_id = ? AND name = ?", [companyId, row.source_id, row.name]);
      } else {
        return res.status(400).json({ error: 'Choose approve or reject.' });
      }
      await audit(req, `jobs.pending.${decision}`, `${row.source_id}:${row.name}`);
      res.json({ ok: true });
    } catch (e) { next(e); }
  });

  router.get('/api/jobs/admin/reports', staff, async (req, res, next) => {
    try {
      const reports = await all('SELECT id, opening_id, reason, note, created_at FROM jobs_reports WHERE resolved_at IS NULL ORDER BY id DESC LIMIT 300');
      const openings = await require('../jobs/keys').openingsByIds(reports.map((r) => r.opening_id), 'id, title, company_id, status, apply_url');
      const rows = reports.map((r) => {
        const o = openings.get(Number(r.opening_id)) || {};
        return { ...r, title: o.title ?? null, company_id: o.company_id ?? null, status: o.status ?? null, apply_url: o.apply_url ?? null };
      });
      res.json({ items: rows });
    } catch (e) { next(e); }
  });

  router.post('/api/jobs/admin/reports/:id', staff, express.json({ limit: '4kb' }), async (req, res, next) => {
    try {
      const id = idParam(req.params.id);
      const r = id && (await get('SELECT * FROM jobs_reports WHERE id = ?', [id]));
      if (!r) return res.status(404).json({ error: 'Not found' });
      const at = new Date().toISOString();
      if (req.body?.action === 'close-opening' && r.opening_id) {
        await run("UPDATE jobs_openings SET review_state = 'rejected' WHERE id = ?", [r.opening_id]);
        feed.invalidate(true);
      }
      await run('UPDATE jobs_reports SET resolved_at = ?, resolved_by = ? WHERE opening_id = ?', [at, getSessionUser(req).username, r.opening_id]);
      await audit(req, `jobs.report.${req.body?.action === 'close-opening' ? 'close' : 'resolve'}`, r.opening_id);
      res.json({ ok: true });
    } catch (e) { next(e); }
  });

  /* ── PSU and government notices (§6) ─────────────────────────────────── */

  // Openings added by hand (src/jobs/manual.js): staff only, like every admin route.
  const manual = () => require('../jobs/manual');
  const who = (req) => getSessionUser(req)?.username || 'staff';
  router.get('/api/jobs/admin/manual', staff, async (req, res, next) => {
    try { res.json({ openings: await manual().list(), types: manual().TYPES, maxCheckDays: manual().MAX_CHECK_DAYS }); } catch (e) { next(e); }
  });
  router.get('/api/jobs/admin/manual/companies', staff, async (req, res, next) => {
    try { res.json({ companies: await manual().searchCompanies(req.query.q) }); } catch (e) { next(e); }
  });
  router.post('/api/jobs/admin/manual/preview', staff, express.json({ limit: '96kb' }), async (req, res, next) => {
    try { const r = await manual().preview(req.body || {}); res.status(r.ok ? 200 : 400).json(r); } catch (e) { next(e); }
  });
  router.post('/api/jobs/admin/manual', staff, express.json({ limit: '96kb' }), async (req, res, next) => {
    try { const r = await manual().add(req.body || {}, who(req)); res.status(r.ok ? 200 : 400).json(r); } catch (e) { next(e); }
  });
  router.post('/api/jobs/admin/manual/:id', staff, express.json({ limit: '4kb' }), async (req, res, next) => {
    try {
      const id = idParam(req.params.id);
      if (!id) return res.status(404).json({ error: 'Not found' });
      const action = req.body?.action;
      const r = action === 'confirm' ? await manual().confirm(id, req.body.checkBy, who(req)) : action === 'close' ? await manual().close(id, who(req)) : { ok: false, error: 'Unknown action' };
      res.status(r.ok ? 200 : r.error === 'Not found' ? 404 : 400).json(r);
    } catch (e) { next(e); }
  });

  router.get('/api/jobs/admin/notices', staff, async (req, res, next) => {
    try {
      res.json(await require('../jobs/notices').listNotices({ state: ['new', 'published', 'rejected'].includes(req.query.state) ? req.query.state : 'new' }));
    } catch (e) { next(e); }
  });

  // Check (src/jobs/upkeep.js): openings with signs of a scam or a broken
  // posting; staff keep or remove each one.
  router.get('/api/jobs/admin/check', staff, async (req, res, next) => {
    try { res.json({ items: await require('../jobs/upkeep').listFlagged() }); } catch (e) { next(e); }
  });
  router.post('/api/jobs/admin/check/:id', staff, express.json({ limit: '2kb' }), async (req, res, next) => {
    try {
      const id = idParam(req.params.id);
      if (!id) return res.status(404).json({ error: 'Not found' });
      const decision = String(req.body?.decision || '');
      const r = await require('../jobs/upkeep').decide(id, decision, who(req));
      if (!r.ok) return res.status(r.error === 'Not found' ? 404 : 400).json(r);
      await audit(req, `jobs.check.${decision}`, String(id));
      res.json(r);
    } catch (e) { next(e); }
  });

  // Fetching (src/jobs/run.js queue): status, fetch everything / one source /
  // one company now, pause and resume, how often a company is read.
  router.get('/api/jobs/admin/fetch', staff, async (req, res, next) => {
    try { res.set('Cache-Control', 'no-store'); res.json(await require('../jobs/run').status()); } catch (e) { next(e); }
  });
  router.post('/api/jobs/admin/fetch', staff, express.json({ limit: '4kb' }), async (req, res, next) => {
    try {
      const R = require('../jobs/run');
      const b = req.body || {};
      const action = String(b.action || '');
      let out;
      if (action === 'all') out = await R.requestFetch({ all: true });
      else if (action === 'source') {
        const kind = String(b.kind || '');
        if (!R.SOURCE_BY_ID.has(kind)) return res.status(400).json({ error: 'Unknown source.' });
        out = await R.requestFetch({ kind });
      } else if (action === 'company') {
        if (!companyIdOk(b.companyId)) return res.status(400).json({ error: 'Unknown company.' });
        out = await R.requestFetch({ companyId: String(b.companyId) });
      } else if (action === 'pause' || action === 'resume') out = await R.setSetting('paused', action === 'pause' ? '1' : '0');
      else if (action === 'settings') {
        const minutes = Number(b.baseMinutes);
        const conc = Number(b.concurrency);
        if (b.baseMinutes != null && !(minutes >= 15 && minutes <= 1440)) return res.status(400).json({ error: 'Read each company every 15 minutes to 24 hours.' });
        if (b.concurrency != null && !(conc >= 1 && conc <= 16)) return res.status(400).json({ error: 'Read 1 to 16 companies at once.' });
        if (b.baseMinutes != null) await R.setSetting('base_minutes', Math.round(minutes));
        if (b.concurrency != null) await R.setSetting('concurrency', Math.round(conc));
        out = await R.settings();
      } else return res.status(400).json({ error: 'Unknown action.' });
      await audit(req, `jobs.fetch.${action}`, String(b.kind || b.companyId || 'all'), out);
      res.json({ ok: true, ...out, status: await R.status() });
    } catch (e) { next(e); }
  });

  // Telegram (src/jobs/telegram.js): the channel new openings are posted to.
  // The bot token is sealed and never sent back; only its last four characters.
  router.get('/api/jobs/admin/telegram', staff, async (req, res, next) => {
    try { res.set('Cache-Control', 'no-store'); res.json(await require('../jobs/telegram').status()); } catch (e) { next(e); }
  });
  router.post('/api/jobs/admin/telegram', staff, express.json({ limit: '4kb' }), async (req, res, next) => {
    try {
      const T = require('../jobs/telegram');
      const b = req.body || {};
      const action = String(b.action || 'save');
      let out;
      if (action === 'save') out = await T.save(b, who(req));
      else if (action === 'test') out = await T.testPost();
      else if (action === 'post') out = await T.step({ force: true });
      else if (action === 'send') {
        // Jobs chosen by hand: now, or from a time, `every` minutes apart.
        const ids = Array.isArray(b.ids) ? b.ids.slice(0, 100) : [];
        out = await T.enqueue(ids, { at: b.at || null, every: b.every, again: !!b.again, by: who(req) });
      } else if (action === 'cancel') out = await T.cancelQueued(b.id);
      else if (action === 'delete') out = await T.deletePost(b.openingId);
      else return res.status(400).json({ error: 'Unknown action.' });
      // Never write the token to the audit log.
      const { token, ...logged } = b;
      await audit(req, `jobs.telegram.${action}`, 'telegram', { ...logged, token: token ? 'changed' : undefined });
      res.json({ ok: true, result: action === 'save' ? undefined : out, status: await T.status() });
    } catch (e) {
      if (e.status) return res.status(e.status).json({ error: e.message });
      if (/^Telegram/.test(e.message || '')) return res.status(502).json({ error: e.message });
      next(e);
    }
  });

  // Importing links (src/jobs/importer.js): pasted, or read in the browser from a CSV, Excel, PDF or text file.
  router.post('/api/jobs/admin/import', staff, express.json({ limit: '256kb' }), async (req, res, next) => {
    try {
      const I = require('../jobs/importer');
      const b = req.body || {};
      const urls = Array.isArray(b.urls) ? b.urls.map(String) : I.linksIn(String(b.text || ''));
      if (!urls.length) return res.status(400).json({ error: 'No links found. Paste links that start with https://' });
      if (urls.length > I.MAX_LINKS) return res.status(400).json({ error: `Import at most ${I.MAX_LINKS} links at a time.` });
      const out = await I.importLinks(urls, { by: who(req) });
      await audit(req, 'jobs.import', `${urls.length} links`, { added: out.results.filter((r) => r.status === 'added').length });
      res.json(out);
    } catch (e) { next(e); }
  });

  // The Telegram assistant (src/jobs/tgagent.js): chat, confirm cards, its own key.
  router.get('/api/jobs/admin/telegram/assistant', staff, async (req, res, next) => {
    try {
      const A = require('../jobs/tgagent');
      res.set('Cache-Control', 'no-store');
      res.json({ settings: await A.settings(), messages: await A.history() });
    } catch (e) { next(e); }
  });
  router.post('/api/jobs/admin/telegram/assistant', staff, express.json({ limit: '16kb' }), async (req, res, next) => {
    try {
      const A = require('../jobs/tgagent');
      const b = req.body || {};
      const action = String(b.action || '');
      let out;
      if (action === 'chat') out = await A.chat(b.text, who(req));
      else if (action === 'decide') {
        out = await A.decide(b.id, !!b.yes, who(req));
        await audit(req, `jobs.telegram.assistant.${b.yes ? 'confirm' : 'cancel'}`, String(b.id), { state: out.state });
      } else if (action === 'save') {
        out = { settings: await A.save(b, who(req)) };
        await audit(req, 'jobs.telegram.assistant.settings', 'assistant', { provider: b.provider, model: b.model, confirm: b.confirm, key: b.apiKey ? 'changed' : undefined });
      } else if (action === 'models') out = await A.models();
      else if (action === 'evaluate') out = { evaluation: await A.evaluate() };
      else if (action === 'clear') out = { ...(await A.clear()), messages: [] };
      else return res.status(400).json({ error: 'Unknown action.' });
      res.json({ ok: true, ...out, settings: await A.settings() });
    } catch (e) {
      if (e.status) return res.status(e.status).json({ error: e.message });
      next(e);
    }
  });

  // Jobs to send by hand (the site's own filters), and what a post will look like.
  router.get('/api/jobs/admin/telegram/jobs', staff, async (req, res, next) => {
    try { res.set('Cache-Control', 'no-store'); res.json(await require('../jobs/telegram').pickList(req.query)); } catch (e) { next(e); }
  });
  router.get('/api/jobs/admin/telegram/preview/:id', staff, async (req, res, next) => {
    try {
      const id = idParam(req.params.id);
      if (!id) return res.status(404).json({ error: 'Not found' });
      res.json(await require('../jobs/telegram').preview(id));
    } catch (e) { if (e.status) return res.status(e.status).json({ error: e.message }); next(e); }
  });
  router.get('/api/jobs/admin/telegram/card/:id', staff, async (req, res, next) => {
    try {
      const id = idParam(String(req.params.id).replace(/\.png$/, ''));
      if (!id) return res.status(404).end();
      const png = await require('../jobs/telegram').previewPng(id);
      res.set({ 'Content-Type': 'image/png', 'Cache-Control': 'private, max-age=300', 'X-Content-Type-Options': 'nosniff' });
      res.end(png);
    } catch (e) { if (e.status) return res.status(e.status).end(); next(e); }
  });

  // Logos: how many companies have one, and fetch the missing ones now (src/jobs/logo.js).
  router.get('/api/jobs/admin/logos', staff, async (req, res, next) => {
    try { res.json(await require('../jobs/logo').coverage()); } catch (e) { next(e); }
  });
  let logoBusy = false;
  router.post('/api/jobs/admin/logos/prefetch', staff, async (req, res, next) => {
    if (logoBusy) return res.status(409).json({ error: 'Logos are being fetched already. Try again in a minute.' });
    logoBusy = true;
    try {
      const result = await require('../jobs/logo').prefetch({ limit: 60, concurrency: 4 });
      await audit(req, 'jobs.logos.prefetch', 'all');
      res.json({ ok: true, result, coverage: await require('../jobs/logo').coverage() });
    } catch (e) { next(e); } finally { logoBusy = false; }
  });

  router.post('/api/jobs/admin/notices/run', staff, async (req, res, next) => {
    try {
      const results = await require('../jobs/notices').watchAll({ force: true });
      await audit(req, 'jobs.notices.run', 'all');
      res.json({ ok: true, results });
    } catch (e) { next(e); }
  });

  router.post('/api/jobs/admin/notices/:id', staff, express.json({ limit: '8kb' }), async (req, res, next) => {
    try {
      const id = String(req.params.id || '');
      if (!/^[a-f0-9]{32}$/.test(id)) return res.status(404).json({ error: 'Not found' });
      const n = await get('SELECT id, state FROM jobs_notices WHERE id = ?', [id]);
      if (!n) return res.status(404).json({ error: 'Not found' });
      if (n.state !== 'new') return res.status(409).json({ error: 'Already decided.' });
      const who = getSessionUser(req).username;
      if (req.body?.decision === 'reject') {
        await run("UPDATE jobs_notices SET state = 'rejected', decided_by = ?, decided_at = ?, note = ? WHERE id = ?", [who, new Date().toISOString(), req.body.note ? String(req.body.note).slice(0, 500) : null, id]);
        await audit(req, 'jobs.notice.reject', id);
        return res.json({ ok: true });
      }
      if (req.body?.decision !== 'approve') return res.status(400).json({ error: 'Choose approve or reject.' });
      const closesAt = req.body.closesAt ? String(req.body.closesAt) : null;
      if (closesAt && !Number.isFinite(Date.parse(closesAt))) return res.status(400).json({ error: 'The last date is not a date.' });
      const openingId = await require('../jobs/notices').publishNotice(id, { title: req.body.title ? String(req.body.title) : null, closesAt }, who);
      feed.invalidate(true);
      await audit(req, 'jobs.notice.publish', id, { openingId });
      res.json({ ok: true, openingId });
    } catch (e) {
      if (/not on the body|no longer on the list/.test(e.message)) return res.status(400).json({ error: e.message });
      next(e);
    }
  });

  return router;
}

module.exports = { createJobsRouter, TRACK_STATES, REPORT_REASONS };
