// Jobs: readers for job systems' public feeds (docs/jobs/README.md §4.1, Tier 1).
//
// Every reader has the same shape:
//   probe(slug)                → { jobs, name } | null   (does this board exist?)
//   list(company, ctx)         → { postings: [Posting], etag?, lastModified?, notModified? }
//   detail(company, posting)   → Posting with descriptionHtml (only where the
//                                list lacks it; called for CSE titles only)
// A Posting:
//   { externalId, title, url, applyUrl, locations: [text], countryCodes: [ISO],
//     workplace, department, typeText, levelText, postedAt, updatedAt, reqId,
//     descriptionHtml, salary: { min, max, currency, period } | null,
//     needsDetail, companyName }
// `company.ats` = { kind, slug, site?, host? } from content/jobs/companies.json.
'use strict';

const { getJson, postJson } = require('../net');
const { parsePlace } = require('../normalize');

const iso = (v) => {
  if (v == null || v === '') return null;
  const d = typeof v === 'number' ? new Date(v) : new Date(String(v));
  return Number.isFinite(d.getTime()) ? d.toISOString() : null;
};
const enc = encodeURIComponent;

/* ── Greenhouse ─────────────────────────────────────────────────────────── */
const greenhouse = {
  kind: 'greenhouse',
  label: 'Greenhouse',
  host: 'boards-api.greenhouse.io',
  async probe(slug) {
    try {
      const { data } = await getJson(`https://boards-api.greenhouse.io/v1/boards/${enc(slug)}/jobs`);
      return { jobs: data.jobs?.length || 0, name: data.jobs?.[0]?.company_name || null };
    } catch { return null; }
  },
  // The light list first (no descriptions: small even for 3,000+ jobs). Up
  // to BIG jobs the descriptions come in one more request; a bigger board
  // reads each job's detail only when it is new or its updated_at changed
  // (run.js fetchDetails), so one huge answer never has to be held at once.
  async list(company, { cache } = {}) {
    const base = `https://boards-api.greenhouse.io/v1/boards/${enc(company.ats.slug)}/jobs`;
    const r = await getJson(base, { cache, timeoutMs: 60000 });
    if (r.notModified) return { notModified: true };
    const light = r.data.jobs || [];
    let full = null;
    if (light.length <= greenhouse.BIG) {
      full = (await getJson(`${base}?content=true`, { timeoutMs: 90000, maxBytes: 30 * 1024 * 1024 })).data.jobs || [];
    }
    const postings = (full || light).map((j) => ({ ...greenhouse.posting(j), needsDetail: !full }));
    return { postings, etag: r.etag, lastModified: r.lastModified };
  },
  BIG: 300,
  posting(j) {
    return {
      externalId: String(j.id),
      title: j.title,
      url: j.absolute_url,
      applyUrl: j.absolute_url,
      locations: [j.location?.name, ...(j.offices || []).map((o) => o.location || o.name)].filter(Boolean),
      countryCodes: [],
      workplace: null,
      department: (j.departments || []).map((d) => d.name).join(', '),
      typeText: (j.metadata || []).filter((m) => /employment|type/i.test(m.name || '')).map((m) => m.value).join(' '),
      postedAt: iso(j.first_published) || iso(j.updated_at),
      updatedAt: iso(j.updated_at),
      closesAt: iso(j.application_deadline),
      reqId: j.requisition_id && !/see opening/i.test(j.requisition_id) ? String(j.requisition_id) : null,
      descriptionHtml: j.content || '',
      salary: null,
      companyName: j.company_name || null,
    };
  },
  async detail(company, p) {
    const { data } = await getJson(`https://boards-api.greenhouse.io/v1/boards/${enc(company.ats.slug)}/jobs/${enc(p.externalId)}`, { timeoutMs: 30000 });
    return { ...p, ...greenhouse.posting(data), needsDetail: false };
  },
};

/* ── Lever ──────────────────────────────────────────────────────────────── */
function leverHtml(j) {
  const lists = (j.lists || []).map((l) => `<h3>${escapeHtml(l.text || '')}</h3><ul>${l.content || ''}</ul>`).join('');
  return `${j.opening || ''}${j.descriptionBody || j.description || ''}${lists}${j.additional || ''}`;
}
const lever = {
  kind: 'lever',
  label: 'Lever',
  host: 'api.lever.co',
  base: (c) => (c.ats.region === 'eu' ? 'https://api.eu.lever.co' : 'https://api.lever.co'),
  async probe(slug) {
    try {
      const { data } = await getJson(`https://api.lever.co/v0/postings/${enc(slug)}?mode=json&limit=5`);
      return Array.isArray(data) ? { jobs: data.length, name: null } : null;
    } catch { return null; }
  },
  async list(company) {
    const out = [];
    for (let skip = 0; skip < 5000; skip += 100) {
      const { data } = await getJson(`${this.base(company)}/v0/postings/${enc(company.ats.slug)}?mode=json&skip=${skip}&limit=100`, { timeoutMs: 60000 });
      if (!Array.isArray(data) || !data.length) break;
      for (const j of data) {
        out.push({
          externalId: j.id,
          title: j.text,
          url: j.hostedUrl,
          applyUrl: j.applyUrl || j.hostedUrl,
          locations: [...new Set([j.categories?.location, ...(j.categories?.allLocations || [])].filter(Boolean))],
          countryCodes: j.country ? [String(j.country).toUpperCase()] : [],
          workplace: j.workplaceType && j.workplaceType !== 'unspecified' ? j.workplaceType : null,
          department: [j.categories?.department, j.categories?.team].filter(Boolean).join(' · '),
          typeText: j.categories?.commitment || '',
          postedAt: iso(j.createdAt),
          updatedAt: iso(j.updatedAt || j.createdAt),
          reqId: null,
          descriptionHtml: leverHtml(j),
          salary: j.salaryRange ? { min: j.salaryRange.min ?? null, max: j.salaryRange.max ?? null, currency: j.salaryRange.currency || null, period: /month/i.test(j.salaryRange.interval || '') ? 'month' : /hour/i.test(j.salaryRange.interval || '') ? 'hour' : 'year' } : null,
          payText: j.salaryDescriptionPlain || null,
        });
      }
      if (data.length < 100) break;
    }
    return { postings: out };
  },
};

/* ── Ashby ──────────────────────────────────────────────────────────────── */
const ashby = {
  kind: 'ashby',
  label: 'Ashby',
  host: 'api.ashbyhq.com',
  async probe(slug) {
    try {
      const { data } = await getJson(`https://api.ashbyhq.com/posting-api/job-board/${enc(slug)}`);
      return Array.isArray(data.jobs) ? { jobs: data.jobs.length, name: null } : null;
    } catch { return null; }
  },
  async list(company, { cache } = {}) {
    // One answer with every description: big boards (900+ jobs) need time.
    const r = await getJson(`https://api.ashbyhq.com/posting-api/job-board/${enc(company.ats.slug)}?includeCompensation=true`, { cache, timeoutMs: 90000, maxBytes: 40 * 1024 * 1024 });
    if (r.notModified) return { notModified: true };
    const postings = (r.data.jobs || []).filter((j) => j.isListed !== false).map((j) => {
      const tier = j.compensation?.summaryComponents?.find((c) => c.compensationType === 'Salary') || null;
      return {
        externalId: j.id,
        title: j.title,
        url: j.jobUrl,
        applyUrl: j.applyUrl || j.jobUrl,
        locations: [j.location, ...(j.secondaryLocations || []).map((s) => s.location)].filter(Boolean),
        countryCodes: [],
        countryNames: [j.address?.postalAddress?.addressCountry].filter(Boolean),
        workplace: j.isRemote ? 'remote' : j.workplaceType || null,
        department: [j.department, j.team].filter(Boolean).join(' · '),
        typeText: j.employmentType || '',
        postedAt: iso(j.publishedAt),
        updatedAt: iso(j.publishedAt),
        reqId: null,
        descriptionHtml: j.descriptionHtml || '',
        salary: tier && (tier.minValue || tier.maxValue) ? { min: tier.minValue ?? null, max: tier.maxValue ?? null, currency: tier.currencyCode || null, period: /month/i.test(tier.interval || '') ? 'month' : /hour/i.test(tier.interval || '') ? 'hour' : 'year' } : null,
        payText: j.compensation?.compensationTierSummary || null,
      };
    });
    return { postings, etag: r.etag, lastModified: r.lastModified };
  },
};

/* ── SmartRecruiters ────────────────────────────────────────────────────── */
const smartrecruiters = {
  kind: 'smartrecruiters',
  label: 'SmartRecruiters',
  host: 'api.smartrecruiters.com',
  async probe(slug) {
    try {
      const { data } = await getJson(`https://api.smartrecruiters.com/v1/companies/${enc(slug)}/postings?limit=1`);
      return data.totalFound ? { jobs: data.totalFound, name: data.content?.[0]?.company?.name || null } : null;
    } catch { return null; }
  },
  async list(company) {
    const out = [];
    for (let offset = 0; offset < 5000; offset += 100) {
      const { data } = await getJson(`https://api.smartrecruiters.com/v1/companies/${enc(company.ats.slug)}/postings?limit=100&offset=${offset}`);
      for (const j of data.content || []) {
        const loc = j.location || {};
        out.push({
          externalId: String(j.id),
          title: j.name,
          url: `https://jobs.smartrecruiters.com/${enc(j.company?.identifier || company.ats.slug)}/${enc(j.id)}`,
          applyUrl: null,
          locations: [[loc.city, loc.region, loc.country?.toUpperCase()].filter(Boolean).join(', ')].filter(Boolean),
          countryCodes: loc.country ? [String(loc.country).toUpperCase()] : [],
          workplace: loc.remote ? 'remote' : loc.hybrid ? 'hybrid' : null,
          department: [j.department?.label, j.function?.label].filter(Boolean).join(' · '),
          typeText: j.typeOfEmployment?.label || '',
          levelText: j.experienceLevel?.label || '',
          postedAt: iso(j.releasedDate),
          updatedAt: iso(j.releasedDate),
          reqId: j.refNumber || null,
          descriptionHtml: '',
          needsDetail: true,
          salary: null,
          companyName: j.company?.name || null,
        });
      }
      if (!data.content || data.content.length < 100 || out.length >= data.totalFound) break;
    }
    return { postings: out };
  },
  async detail(company, p) {
    const { data } = await getJson(`https://api.smartrecruiters.com/v1/companies/${enc(company.ats.slug)}/postings/${enc(p.externalId)}`);
    const s = data.jobAd?.sections || {};
    const part = (x) => (x && x.text ? `<h3>${escapeHtml(x.title || '')}</h3>${x.text}` : '');
    return {
      ...p,
      url: data.postingUrl || p.url,
      applyUrl: data.applyUrl || data.postingUrl || p.url,
      descriptionHtml: [s.companyDescription, s.jobDescription, s.qualifications, s.additionalInformation].map(part).join(''),
      needsDetail: false,
    };
  },
};

/* ── Workable ───────────────────────────────────────────────────────────── */
const workable = {
  kind: 'workable',
  label: 'Workable',
  host: 'apply.workable.com',
  async probe(slug) {
    try {
      const { data } = await getJson(`https://apply.workable.com/api/v1/widget/accounts/${enc(slug)}`);
      return Array.isArray(data.jobs) ? { jobs: data.jobs.length, name: data.name || null } : null;
    } catch { return null; }
  },
  async list(company) {
    const { data } = await getJson(`https://apply.workable.com/api/v1/widget/accounts/${enc(company.ats.slug)}?details=true`);
    const postings = (data.jobs || []).map((j) => ({
      externalId: j.shortcode,
      title: j.title,
      url: j.url || j.shortlink,
      applyUrl: j.application_url || j.url,
      locations: (j.locations && j.locations.length ? j.locations : [j]).map((l) => [l.city, l.region || l.state, l.country].filter(Boolean).join(', ')),
      countryCodes: (j.locations || []).map((l) => l.countryCode).filter(Boolean),
      workplace: j.telecommuting ? 'remote' : null,
      department: j.department || '',
      typeText: j.employment_type || '',
      levelText: j.experience || '',
      postedAt: iso(j.published_on || j.created_at),
      updatedAt: iso(j.published_on || j.created_at),
      reqId: null,
      descriptionHtml: j.description || '',
      salary: null,
      companyName: data.name || null,
    }));
    return { postings };
  },
};

/* ── Recruitee ──────────────────────────────────────────────────────────── */
const recruitee = {
  kind: 'recruitee',
  label: 'Recruitee',
  hostOf: (c) => `${c.ats.slug}.recruitee.com`,
  async probe(slug) {
    try {
      const { data } = await getJson(`https://${enc(slug)}.recruitee.com/api/offers/`);
      return Array.isArray(data.offers) ? { jobs: data.offers.length, name: data.offers[0]?.company_name || null } : null;
    } catch { return null; }
  },
  async list(company) {
    const { data } = await getJson(`https://${enc(company.ats.slug)}.recruitee.com/api/offers/`);
    const postings = (data.offers || []).filter((j) => j.status === 'published' || !j.status).map((j) => ({
      externalId: String(j.id),
      title: j.title,
      url: j.careers_url,
      applyUrl: j.careers_apply_url || j.careers_url,
      locations: (j.locations && j.locations.length ? j.locations.map((l) => [l.city, l.state, l.country].filter(Boolean).join(', ')) : [j.location]).filter(Boolean),
      countryCodes: [j.country_code].filter(Boolean).map((c) => c.toUpperCase()),
      workplace: j.remote ? 'remote' : j.hybrid ? 'hybrid' : null,
      department: j.department || '',
      typeText: j.employment_type_code || '',
      levelText: j.experience_code || '',
      postedAt: iso(j.published_at || j.created_at),
      updatedAt: iso(j.updated_at || j.published_at),
      reqId: null,
      descriptionHtml: `${j.description || ''}${j.requirements ? `<h3>Requirements</h3>${j.requirements}` : ''}`,
      salary: j.salary && (j.salary.min || j.salary.max) ? { min: Number(j.salary.min) || null, max: Number(j.salary.max) || null, currency: j.salary.currency || null, period: /month/i.test(j.salary.period || '') ? 'month' : 'year' } : null,
      companyName: j.company_name || null,
    }));
    return { postings };
  },
};

/* ── Personio (XML feed) ────────────────────────────────────────────────── */
const personio = {
  kind: 'personio',
  label: 'Personio',
  hostOf: (c) => `${c.ats.slug}.jobs.personio.de`,
  async probe() { return null; },
  async list(company) {
    const { getText } = require('../net');
    const { text } = await getText(`https://${enc(company.ats.slug)}.jobs.personio.de/xml?language=en`, { maxBytes: 8 * 1024 * 1024 });
    // Parsed with cheerio in XML mode: no external entities, no DTDs (§17.2).
    const cheerio = require('cheerio');
    const $ = cheerio.load(text.replace(/<!DOCTYPE[^>]*>/gi, '').replace(/<!ENTITY[^>]*>/gi, ''), { xmlMode: true });
    const postings = $('position').toArray().map((el) => {
      const $p = $(el);
      const desc = $p.find('jobDescription').toArray().map((d) => `<h3>${escapeHtml($(d).find('name').text())}</h3>${$(d).find('value').text()}`).join('');
      const id = $p.find('id').first().text();
      return {
        externalId: id,
        title: $p.find('name').first().text(),
        url: `https://${company.ats.slug}.jobs.personio.de/job/${enc(id)}`,
        applyUrl: `https://${company.ats.slug}.jobs.personio.de/job/${enc(id)}#apply`,
        locations: [$p.find('office').first().text()].filter(Boolean),
        countryCodes: [],
        workplace: null,
        department: $p.find('department').first().text(),
        typeText: $p.find('employmentType').first().text(),
        levelText: $p.find('seniority').first().text(),
        postedAt: iso($p.find('createdAt').first().text()),
        updatedAt: iso($p.find('createdAt').first().text()),
        reqId: null,
        descriptionHtml: desc,
        salary: null,
      };
    });
    return { postings };
  },
};

/* ── Workday (the careers site's own JSON; not a published API: used gently) ── */
const workday = {
  kind: 'workday',
  label: 'Workday',
  hostOf: (c) => c.ats.host,
  // Job pages: {tenant}.wdN.myworkdayjobs.com/{site}, or wdN.myworkdaysite.com/recruiting/{tenant}/{site}.
  pageBase: ({ host, tenant, site }) => (/myworkdaysite\.com$/.test(host) ? `https://${host}/recruiting/${enc(tenant)}/${enc(site)}` : `https://${host}/${enc(site)}`),
  async probe() { return null; },
  async list(company) {
    const { host, tenant, site } = company.ats;
    const page = workday.pageBase(company.ats);
    const base = `https://${host}/wday/cxs/${enc(tenant)}/${enc(site)}`;
    const out = [];
    // India only, by Workday's own country filter. A search returns at most
    // 2,000 jobs, so a big employer's India roles were cut off behind its US
    // ones, and every job read is one more call (2026-12-21: Walmart lists
    // 2,000+ jobs, 197 of them in India). The first page names the filter.
    let facets = company.ats.facets || null;
    if (!facets && company.ats.everywhere !== true) facets = await indiaFacet(base, company.ats.search || '');
    const indiaOnly = !!facets;
    facets = facets || {};
    const seen = new Set();
    let total = null; // Workday sends the total on the first page only
    for (let offset = 0; offset < 2000; offset += 20) {
      const { data } = await postJson(`${base}/jobs`, { appliedFacets: facets, limit: 20, offset, searchText: company.ats.search || '' });
      const list = data.jobPostings || [];
      if (total == null) total = Number(data.total) || 0;
      for (const j of list) {
        if (!j.externalPath) continue;
        // The requisition number, wherever this site puts it among the job's
        // bullet lines: the one its address ends with. (Some sites list the
        // place first, which many jobs share.)
        const req = (j.bulletFields || []).find((b) => b && new RegExp(`_${String(b).replace(/[^A-Za-z0-9]+/g, '[^A-Za-z0-9]*').replace(/\[\^A-Za-z0-9\]\*$/, '')}(-\\d+)?$`, 'i').test(j.externalPath)) || null;
        const id = req || j.externalPath;
        if (seen.has(id)) continue; // one requisition listed once per place: its page names them all
        seen.add(id);
        // A big site with no country filter: only the jobs whose place may be in India.
        if (!indiaOnly && total > 400 && company.ats.everywhere !== true && !/^\d+ locations$/i.test(String(j.locationsText || '').trim()) && parsePlace(j.locationsText).country !== 'IN') continue;
        out.push({
          externalId: id,
          title: j.title,
          url: `${page}${j.externalPath}`,
          applyUrl: `${page}${j.externalPath}/apply`,
          locations: [j.locationsText].filter(Boolean),
          countryCodes: indiaOnly ? ['IN'] : [], // Workday's own India filter lists it
          workplace: workdayMode(j.remoteType) || (/remote/i.test(j.locationsText || '') ? 'remote' : null),
          department: '',
          typeText: '',
          postedAt: workdayPosted(j.postedOn),
          updatedAt: null,
          reqId: req,
          descriptionHtml: '',
          needsDetail: true,
          path: j.externalPath,
          salary: null,
        });
      }
      if (list.length < 20 || offset + 20 >= total) break;
      await new Promise((r) => setTimeout(r, 400)); // gentle: Workday rate-limits per IP
    }
    return { postings: out };
  },
  async detail(company, p) {
    const { host, tenant, site } = company.ats;
    const { data } = await getJson(`https://${host}/wday/cxs/${enc(tenant)}/${enc(site)}${p.path}`);
    const j = data.jobPostingInfo || {};
    const locs = [j.location, ...(j.additionalLocations || [])].filter(Boolean);
    return {
      ...p,
      title: j.title || p.title,
      url: j.externalUrl || p.url,
      applyUrl: j.externalUrl ? `${j.externalUrl}/apply` : p.applyUrl,
      locations: locs.length ? locs : p.locations,
      countryCodes: [...new Set([j.jobRequisitionLocation?.country?.alpha2Code, ...(p.countryCodes || [])].filter(Boolean))],
      workplace: workdayMode(j.remoteType) || p.workplace,
      typeText: j.timeType || '',
      postedAt: iso(j.startDate) || p.postedAt,
      reqId: j.jobReqId || p.reqId,
      descriptionHtml: j.jobDescription || '',
      needsDetail: false,
    };
  },
};

// "Posted 3 Days Ago" / "Posted Today" / "Posted 30+ Days Ago" → an ISO date (approximate by days, never in the future).
/**
 * The country filter Workday offers for India on this careers site
 * ({ locationCountry: [id] } on most), or null when the site has none: then
 * every job is read as before.
 */
async function indiaFacet(base, searchText) {
  const { data } = await postJson(`${base}/jobs`, { appliedFacets: {}, limit: 1, offset: 0, searchText });
  const walk = (values, param, named) => {
    for (const v of values || []) {
      if (v.values) { const hit = walk(v.values, v.facetParameter || param, named); if (hit) return hit; continue; }
      if (named.test(param || '') && /^india$/i.test(String(v.descriptor || '').trim()) && v.id) return { [param]: [v.id] };
    }
    return null;
  };
  // The country filter first; some sites call it a region or a location level.
  for (const named of [/country/i, /location|region|hierarchy/i]) {
    for (const f of data.facets || []) {
      const hit = walk(f.values, f.facetParameter, named);
      if (hit) return hit;
    }
  }
  return null;
}

/** Workday's own remote field ("Hybrid", "Fully Remote", "On-Site"), or null. */
function workdayMode(v) {
  const s = String(v || '').toLowerCase();
  return /hybrid|flex/.test(s) ? 'hybrid' : /remote/.test(s) ? 'remote' : /on-?\s?site|office/.test(s) ? 'onsite' : null;
}

function workdayPosted(s) {
  const t = String(s || '').toLowerCase();
  const day = 86400e3;
  if (/today/.test(t)) return new Date().toISOString();
  if (/yesterday/.test(t)) return new Date(Date.now() - day).toISOString();
  const m = /(\d+)\+?\s*days?/.exec(t);
  return m ? new Date(Date.now() - Number(m[1]) * day).toISOString() : null;
}

function escapeHtml(s) {
  return String(s || '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

module.exports = { greenhouse, lever, ashby, smartrecruiters, workable, recruitee, personio, workday, workdayPosted, escapeHtml };
