// Jobs: job boards whose API terms allow showing their listings
// (docs/jobs/README.md §4.4, Tier 4). Each keeps its credit line, and its
// listings only publish for companies staff have confirmed (§5.8 rule 5).
//
// Terms read from each API's own answer on 2026-12-20:
//   Remote OK  "link back (followed) … mention Remote OK as a source; no logo"
//   Jobicy     "credit Jobicy with a direct link … apply buttons to the original job URL"
//   Himalayas  link back and name Himalayas
//   Arbeitnow  "for commercial use, please get in touch": off until the owner agrees with them
//   Adzuna     free key; commercial use needs their agreement: off until the owner has it
'use strict';

const { getJson, postJson } = require('../net');

const iso = (v) => {
  if (v == null || v === '') return null;
  const n = Number(v);
  const d = Number.isFinite(n) && n > 1e9 ? new Date(n < 1e12 ? n * 1000 : n) : new Date(String(v));
  return Number.isFinite(d.getTime()) ? d.toISOString() : null;
};

// Remote jobs that people in India may take (no restriction, or one that names India / Asia / worldwide).
const OPEN_TO_INDIA = (restrictions) => {
  const list = [].concat(restrictions || []).map((s) => String(s).toLowerCase());
  return !list.length || list.some((s) => /india|asia|apac|worldwide|anywhere|global/.test(s));
};

const remoteok = {
  kind: 'remoteok',
  label: 'Remote OK',
  board: true,
  host: 'remoteok.com',
  credit: { text: 'Remote OK', url: 'https://remoteok.com' },
  async list() {
    const { data } = await getJson('https://remoteok.com/api');
    const postings = (Array.isArray(data) ? data : []).filter((j) => j && j.id && j.position).filter((j) => OPEN_TO_INDIA(j.location && !/worldwide|anywhere/i.test(j.location) ? [j.location] : [])).map((j) => ({
      externalId: String(j.id),
      title: j.position,
      url: j.url,
      applyUrl: j.url, // Remote OK's terms: link to the listing on Remote OK
      locations: ['Remote', j.location].filter(Boolean),
      countryCodes: [],
      workplace: 'remote',
      department: (j.tags || []).join(', '),
      typeText: '',
      postedAt: iso(j.date || j.epoch),
      updatedAt: iso(j.date || j.epoch),
      descriptionHtml: j.description || '',
      salary: Number(j.salary_min) > 0 ? { min: Number(j.salary_min), max: Number(j.salary_max) || null, currency: 'USD', period: 'year' } : null,
      companyName: j.company,
      tags: j.tags || [],
    }));
    return { postings };
  },
};

const jobicy = {
  kind: 'jobicy',
  label: 'Jobicy',
  board: true,
  host: 'jobicy.com',
  credit: { text: 'Jobicy', url: 'https://jobicy.com' },
  async list() {
    const out = [];
    for (const geo of ['india', 'apac', 'anywhere']) {
      const { data } = await getJson(`https://jobicy.com/api/v2/remote-jobs?count=100&geo=${geo}&industry=dev`);
      for (const j of data.jobs || []) {
        out.push({
          externalId: String(j.id),
          title: j.jobTitle,
          url: j.url,
          applyUrl: j.url,
          locations: ['Remote', j.jobGeo].filter(Boolean),
          countryCodes: /india/i.test(j.jobGeo || '') ? ['IN'] : [],
          workplace: 'remote',
          department: [].concat(j.jobIndustry || []).join(', '),
          typeText: [].concat(j.jobType || []).join(' '),
          levelText: j.jobLevel || '',
          postedAt: iso(j.pubDate),
          updatedAt: iso(j.pubDate),
          closesAt: iso(j.expiryDate),
          descriptionHtml: j.jobDescription || '',
          salary: j.salaryMin ? { min: Number(j.salaryMin), max: Number(j.salaryMax) || null, currency: j.salaryCurrency || 'USD', period: /month/i.test(j.salaryPeriod || '') ? 'month' : /hour/i.test(j.salaryPeriod || '') ? 'hour' : 'year' } : null,
          companyName: j.companyName,
        });
      }
    }
    const seen = new Set();
    return { postings: out.filter((p) => (seen.has(p.externalId) ? false : seen.add(p.externalId))) };
  },
};

const himalayas = {
  kind: 'himalayas',
  label: 'Himalayas',
  board: true,
  host: 'himalayas.app',
  credit: { text: 'Himalayas', url: 'https://himalayas.app' },
  async list() {
    const out = [];
    for (let page = 1; page <= 10; page++) {
      const { data } = await getJson(`https://himalayas.app/jobs/api/search?country=India&page=${page}`);
      const list = data.jobs || [];
      for (const j of list) {
        if (!OPEN_TO_INDIA(j.locationRestrictions)) continue;
        out.push({
          externalId: j.guid || j.applicationLink,
          title: j.title,
          url: j.guid || j.applicationLink,
          applyUrl: j.applicationLink || j.guid,
          locations: ['Remote', ...[].concat(j.locationRestrictions || [])],
          countryCodes: [].concat(j.locationRestrictions || []).some((s) => /india/i.test(s)) ? ['IN'] : [],
          workplace: 'remote',
          department: [].concat(j.parentCategories || []).join(', '),
          typeText: j.employmentType || '',
          levelText: [].concat(j.seniority || []).join(' '),
          postedAt: iso(j.pubDate),
          updatedAt: iso(j.pubDate),
          closesAt: iso(j.expiryDate),
          descriptionHtml: j.description || '',
          salary: j.minSalary ? { min: Number(j.minSalary), max: Number(j.maxSalary) || null, currency: j.currency || 'USD', period: /month/i.test(j.salaryPeriod || '') ? 'month' : 'year' } : null,
          companyName: j.companyName,
        });
      }
      if (list.length < 20) break;
      await new Promise((r) => setTimeout(r, 500));
    }
    return { postings: out };
  },
};

const arbeitnow = {
  kind: 'arbeitnow',
  label: 'Arbeitnow',
  board: true,
  host: 'www.arbeitnow.com',
  credit: { text: 'Arbeitnow', url: 'https://www.arbeitnow.com' },
  offByDefault: 'Their terms ask commercial users to agree a fee first.',
  async list() {
    const { data } = await getJson('https://www.arbeitnow.com/api/job-board-api?page=1');
    const postings = (data.data || []).filter((j) => j.remote).map((j) => ({
      externalId: j.slug,
      title: j.title,
      url: j.url,
      applyUrl: j.url,
      locations: ['Remote', j.location].filter(Boolean),
      countryCodes: [],
      workplace: 'remote',
      department: (j.tags || []).join(', '),
      typeText: (j.job_types || []).join(' '),
      postedAt: iso(j.created_at),
      updatedAt: iso(j.created_at),
      descriptionHtml: j.description || '',
      salary: null,
      companyName: j.company_name,
    }));
    return { postings };
  },
};

// Searches aimed at India's early-career roles (owner, 2026-12-21: "freshers
// first, 500+ every time"), after the whole IT category. Kept within each
// board's free limit: Adzuna 24 calls a run, Jooble 12 (100 a day, runs every 3 h).
const EARLY_WORDS = ['fresher', 'freshers', 'intern', 'internship', 'trainee', 'graduate', 'apprentice', 'apprenticeship', 'entry level'];
const httpsUrl = (u) => String(u || '').replace(/^http:\/\//i, 'https://');

const adzuna = {
  kind: 'adzuna',
  label: 'Adzuna',
  board: true,
  host: 'api.adzuna.com',
  // Their terms: every listing shown carries "Adzuna" linked to the local site;
  // only the short description they send is used; closed jobs are removed.
  credit: { text: 'Jobs by Adzuna', url: 'https://www.adzuna.in', badge: true },
  offByDefault: 'Needs a free Adzuna app id and key (Admin → Jobs → Sources). Free to show on a public site with no login or charge, with the Adzuna credit on each listing (terms read 2026-12-21).',
  async list(_c, { keys, budget = 24 } = {}) {
    if (!keys?.appId || !keys?.appKey) return { postings: [] };
    const seen = new Set();
    const out = [];
    let calls = 0;
    const base = (page) => `https://api.adzuna.com/v1/api/jobs/in/search/${page}?app_id=${encodeURIComponent(keys.appId)}&app_key=${encodeURIComponent(keys.appKey)}&results_per_page=50&max_days_old=30&sort_by=date&content-type=application/json`;
    const searches = [
      { q: `&what_or=${encodeURIComponent(EARLY_WORDS.join(' '))}&category=it-jobs`, pages: 8 },
      { q: `&what_or=${encodeURIComponent(EARLY_WORDS.join(' '))}&category=engineering-jobs`, pages: 4 },
      { q: '&category=it-jobs', pages: 12 },
    ];
    for (const s of searches) {
      for (let page = 1; page <= s.pages && calls < budget; page++) {
        calls++;
        const { data } = await getJson(base(page) + s.q, { timeoutMs: 30000 });
        const list = data.results || [];
        for (const j of list) {
          if (seen.has(String(j.id))) continue;
          seen.add(String(j.id));
          out.push({
            externalId: String(j.id),
            title: j.title,
            url: httpsUrl(j.redirect_url),
            applyUrl: httpsUrl(j.redirect_url),
            locations: [j.location?.display_name].filter(Boolean),
            countryCodes: ['IN'],
            workplace: null,
            department: j.category?.label || '',
            typeText: [j.contract_time, j.contract_type].filter(Boolean).join(' '),
            postedAt: iso(j.created),
            updatedAt: iso(j.created),
            descriptionHtml: j.description || '',
            // A predicted salary is Adzuna's estimate, never the employer's: not shown.
            salary: String(j.salary_is_predicted) === '1' || !j.salary_min ? null : { min: Number(j.salary_min), max: Number(j.salary_max) || null, currency: 'INR', period: 'year' },
            companyName: j.company?.display_name,
          });
        }
        if (list.length < 50) break;
        await new Promise((r) => setTimeout(r, 300));
      }
    }
    return { postings: out };
  },
};

const jooble = {
  kind: 'jooble',
  label: 'Jooble',
  board: true,
  host: 'jooble.org',
  credit: { text: 'Jobs by Jooble', url: 'https://in.jooble.org', badge: true },
  offByDefault: 'Needs a free Jooble India key (Admin → Jobs → Sources); 100 requests a day. Each listing links to Jooble with its credit.',
  async list(_c, { keys, budget = 12 } = {}) {
    if (!keys?.key) return { postings: [] };
    const words = ['fresher software engineer', 'graduate engineer trainee', 'software developer intern', 'internship computer science', 'apprentice engineering', 'associate software engineer', 'junior developer', 'data analyst fresher', 'trainee developer', 'entry level IT', 'QA fresher', 'campus hiring engineer'];
    const seen = new Set();
    const out = [];
    let host = 'jooble.org';
    for (const keywords of words.slice(0, budget)) {
      let data;
      try {
        ({ data } = await postJson(`https://${host}/api/${encodeURIComponent(keys.key)}`, { keywords, location: 'India', page: 1, ResultOnPage: 50 }, { timeoutMs: 30000 }));
      } catch (e) {
        // A key made on in.jooble.org may answer only there.
        if (host === 'jooble.org' && /40[34]/.test(String(e.message))) {
          host = 'in.jooble.org';
          ({ data } = await postJson(`https://${host}/api/${encodeURIComponent(keys.key)}`, { keywords, location: 'India', page: 1, ResultOnPage: 50 }, { timeoutMs: 30000 }));
        } else throw e;
      }
      for (const j of data.jobs || []) {
        const id = String(j.id || j.link || '');
        if (!id || seen.has(id) || !j.company) continue;
        seen.add(id);
        out.push({
          externalId: id,
          title: j.title,
          url: httpsUrl(j.link),
          applyUrl: httpsUrl(j.link),
          locations: [j.location].filter(Boolean),
          countryCodes: ['IN'],
          workplace: /remote|work from home/i.test(`${j.location} ${j.title}`) ? 'remote' : null,
          department: '',
          typeText: j.type || '',
          postedAt: iso(j.updated),
          updatedAt: iso(j.updated),
          descriptionHtml: j.snippet || '',
          salary: null, // a formatted string ("{min} - {max} {currency}"); the pay reader reads it from the words instead
          companyName: j.company,
        });
      }
      await new Promise((r) => setTimeout(r, 400));
    }
    return { postings: out };
  },
};

module.exports = { remoteok, jobicy, himalayas, arbeitnow, adzuna, jooble, EARLY_WORDS, OPEN_TO_INDIA };
