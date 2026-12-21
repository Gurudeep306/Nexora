// Jobs: readers for big companies' own careers sites (docs/jobs/README.md §4.2).
//
// These read the same public JSON the company's careers page loads in a
// visitor's browser. They are used gently (one request at a time, a pause
// between pages) and only where the company has no better source.
'use strict';

const { getJson, postJson, getText, robotsAllows } = require('../net');

const iso = (v) => {
  const d = new Date(String(v || ''));
  return Number.isFinite(d.getTime()) ? d.toISOString() : null;
};

/* ── Amazon (amazon.jobs) ───────────────────────────────────────────────── */
// CSE categories on amazon.jobs.
const AMAZON_CATEGORIES = ['software-development', 'machine-learning-science', 'data-science', 'research-science', 'systems-quality-security-engineering', 'business-intelligence', 'database-administration', 'solutions-architect', 'hardware-development', 'information-technology'];

function amazonHtml(j) {
  const part = (title, text) => (text ? `<h3>${title}</h3><p>${text}</p>` : '');
  // Amazon writes lists as "- item<br/>- item".
  const list = (title, text) => {
    if (!text) return '';
    const items = String(text).split(/<br\s*\/?>/i).map((s) => s.replace(/^\s*[-•]\s*/, '').trim()).filter(Boolean);
    return `<h3>${title}</h3><ul>${items.map((i) => `<li>${i}</li>`).join('')}</ul>`;
  };
  return `${part('About the role', j.description)}${list('Basic qualifications', j.basic_qualifications)}${list('Preferred qualifications', j.preferred_qualifications)}`;
}

const amazon = {
  kind: 'amazon',
  label: 'amazon.jobs',
  host: 'www.amazon.jobs',
  async probe() { return null; },
  async list(company) {
    const out = [];
    const countries = company.ats.countries || ['IND'];
    for (const country of countries) {
      for (const cat of AMAZON_CATEGORIES) {
        for (let offset = 0; offset < 3000; offset += 100) {
          const q = `country=${country}&category%5B%5D=${cat}&result_limit=100&offset=${offset}&sort=recent`;
          const { data } = await getJson(`https://www.amazon.jobs/en/search.json?${q}`);
          const list = data.jobs || [];
          for (const j of list) {
            out.push({
              externalId: String(j.id_icims || j.id),
              title: j.title,
              url: `https://www.amazon.jobs${j.job_path}`,
              applyUrl: j.url_next_step || `https://www.amazon.jobs${j.job_path}`,
              locations: [j.normalized_location || j.location].filter(Boolean),
              countryCodes: [j.country_code === 'IND' ? 'IN' : null].filter(Boolean),
              workplace: null,
              department: [j.job_category, j.team?.label].filter(Boolean).join(' · '),
              typeText: `${j.job_schedule_type || ''}${j.is_intern ? ' intern' : ''}`,
              postedAt: iso(j.posted_date),
              updatedAt: null,
              reqId: String(j.id_icims || ''),
              descriptionHtml: amazonHtml(j),
              salary: null,
              companyName: j.company_name || 'Amazon',
              categoryHint: cat,
            });
          }
          if (list.length < 100) break;
          await new Promise((r) => setTimeout(r, 500));
        }
      }
    }
    // The same job can sit in two categories.
    const seen = new Set();
    return { postings: out.filter((p) => (seen.has(p.externalId) ? false : seen.add(p.externalId))) };
  },
};


/* ── Phenom careers sites (Cisco, and others built on Phenom) ───────────── */
// The search page loads its jobs from POST /widgets ("refineSearch"); each job
// page carries the whole posting in phApp.ddo.jobDetail. Config in
// companies.json: { kind: 'phenom', host, lang: 'en_global', site: 'global',
// path: '/global/en', countries: ['India'] }.

/** The JSON object assigned to `phApp.ddo` in a Phenom page, or null. */
function phenomDdo(html) {
  const i = html.indexOf('phApp.ddo = ');
  if (i < 0) return null;
  const s = html.slice(i + 'phApp.ddo = '.length);
  // Find the end of the object by counting braces outside strings.
  let depth = 0;
  let inStr = false;
  let esc = false;
  for (let k = 0; k < s.length; k++) {
    const c = s[k];
    if (inStr) {
      if (esc) esc = false;
      else if (c === '\\') esc = true;
      else if (c === '"') inStr = false;
      continue;
    }
    if (c === '"') inStr = true;
    else if (c === '{') depth++;
    else if (c === '}') {
      depth--;
      if (depth === 0) {
        try { return JSON.parse(s.slice(0, k + 1)); } catch { return null; }
      }
    }
  }
  return null;
}

function phenomPlaces(j) {
  const out = [];
  let multi = j.multi_location;
  if (typeof multi === 'string') {
    try { multi = JSON.parse(multi.replace(/'/g, '"')); } catch { multi = null; }
  }
  if (Array.isArray(multi)) for (const m of multi) out.push(typeof m === 'string' ? m : [m.cityState || m.city, m.country].filter(Boolean).join(', '));
  if (!out.length) out.push([j.city, j.state, j.country].filter(Boolean).join(', '));
  return [...new Set(out.filter(Boolean))];
}

const phenom = {
  kind: 'phenom',
  label: 'Careers site (Phenom)',
  hostOf: (c) => c.ats.host,
  async probe() { return null; },
  async list(company) {
    const { host, lang = 'en_global', site = 'global', path = '/global/en', countries = ['India'] } = company.ats;
    const out = [];
    for (let from = 0; from < 3000; from += 50) {
      const body = {
        lang, deviceType: 'desktop', country: site, pageName: 'search-results', ddoKey: 'refineSearch', sortBy: '', subsearch: '',
        from, jobs: true, counts: false, all_fields: ['country'], size: 50, clearAll: false, jdsource: 'facets', isSliderEnable: false,
        keywords: '', global: true, selected_fields: { country: countries }, locationData: {},
      };
      const { data } = await postJson(`https://${host}/widgets`, body);
      const r = data.refineSearch || {};
      const list = r.data?.jobs || [];
      for (const j of list) {
        if (countries.length && !countries.includes(j.country) && !phenomPlaces(j).some((p) => countries.some((c) => p.includes(c)))) continue;
        const slug = String(j.title || '').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '');
        out.push({
          externalId: String(j.jobId || j.reqId),
          title: j.title,
          url: `https://${host}${path}/job/${encodeURIComponent(j.jobId)}/${slug}`,
          applyUrl: j.applyUrl || `https://${host}${path}/job/${encodeURIComponent(j.jobId)}/${slug}`,
          locations: phenomPlaces(j),
          countryCodes: [],
          workplace: /remote/i.test(`${j.RemoteType || ''} ${j.remote || ''}`) ? 'remote' : null,
          department: j.category || '',
          typeText: j.type || '',
          postedAt: iso(j.postedDate),
          updatedAt: iso(j.jobUpdatedDate || j.postedDate),
          reqId: String(j.reqId || j.jobId || ''),
          descriptionHtml: '',
          needsDetail: true,
          salary: null,
          companyName: company.name,
        });
      }
      if (list.length < 50 || from + 50 >= (r.totalHits || 0)) break;
      await new Promise((res) => setTimeout(res, 400));
    }
    return { postings: out };
  },
  async detail(company, p) {
    const page = await getText(p.url, { timeoutMs: 20000, maxBytes: 4 * 1024 * 1024 });
    const ddo = phenomDdo(page.text);
    const job = ddo?.jobDetail?.data?.job;
    if (!job?.description) return { ...p, keepStored: true };
    return { ...p, descriptionHtml: job.description, applyUrl: job.applyUrl || p.applyUrl, needsDetail: false };
  },
};

/* ── Any careers page with schema.org JobPosting (Accenture, Vanguard…) ─── */
// For companies whose careers site has no list we may read, staff (or the
// owner's checked list) name the exact posting pages in companies.json:
// { kind: 'pages', urls: [...] }. Each page is read for its JobPosting data,
// the structured data careers sites publish for search engines, every run;
// a page that no longer has an open posting counts as missing, and after two
// misses the opening closes (pipeline rule).

/** The JobPosting objects in a page's JSON-LD. */
function jobPostingsIn(html) {
  const out = [];
  for (const m of String(html).matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)) {
    let d;
    try { d = JSON.parse(m[1].trim()); } catch { continue; }
    const items = Array.isArray(d) ? d : d['@graph'] ? d['@graph'] : [d];
    for (const it of items) if (it && (it['@type'] === 'JobPosting' || (Array.isArray(it['@type']) && it['@type'].includes('JobPosting')))) out.push(it);
  }
  return out;
}

function placesOf(jp) {
  const list = [].concat(jp.jobLocation || []);
  const out = [];
  for (const l of list) {
    const a = l?.address || {};
    const parts = [a.addressLocality, a.addressRegion, a.addressCountry?.name || a.addressCountry].filter((x) => x && x !== 'unavailable');
    if (parts.length) out.push(parts.join(', '));
  }
  if (/TELECOMMUTE/i.test(String(jp.jobLocationType || ''))) out.push('Remote');
  return [...new Set(out)];
}

function postingFromPage(url, jp) {
  const salary = jp.baseSalary?.value;
  return {
    externalId: String(jp.identifier?.value || jp.identifier || url).slice(0, 200),
    title: jp.title,
    url,
    applyUrl: jp.url && /^https:\/\//.test(jp.url) ? jp.url : url,
    locations: placesOf(jp),
    countryCodes: [],
    workplace: /TELECOMMUTE/i.test(String(jp.jobLocationType || '')) ? 'remote' : null,
    department: '',
    typeText: [].concat(jp.employmentType || []).join(' '),
    postedAt: iso(jp.datePosted),
    closesAt: jp.validThrough && Date.parse(jp.validThrough) - Date.now() < 120 * 86400e3 ? iso(jp.validThrough) : null,
    updatedAt: null,
    reqId: jp.identifier?.value ? String(jp.identifier.value) : null,
    descriptionHtml: String(jp.description || ''),
    salary: salary && (salary.minValue || salary.maxValue) && jp.baseSalary.currency
      ? { min: salary.minValue ?? null, max: salary.maxValue ?? null, currency: jp.baseSalary.currency, period: /MONTH/i.test(salary.unitText || '') ? 'month' : /HOUR/i.test(salary.unitText || '') ? 'hour' : 'year' }
      : null,
  };
}

/** Read one posting page: its JobPosting (or, for Phenom pages, the job in phApp.ddo). Null when closed or unreadable. */
async function readJobPage(url) {
  if (!(await robotsAllows(url))) throw new Error(`robots.txt does not allow ${url}`);
  const page = await getText(url, { timeoutMs: 20000, maxBytes: 4 * 1024 * 1024 });
  const jp = jobPostingsIn(page.text)[0];
  if (jp?.title && jp.description) {
    if (jp.validThrough && Date.parse(jp.validThrough) < Date.now()) return null;
    return postingFromPage(page.url || url, jp);
  }
  const job = phenomDdo(page.text)?.jobDetail?.data?.job;
  if (job?.title && job.description) {
    return {
      externalId: String(job.jobId || job.reqId || url), title: job.title, url, applyUrl: job.applyUrl || url,
      locations: phenomPlaces(job), countryCodes: [], workplace: null, department: job.category || '', typeText: job.type || '',
      postedAt: iso(job.postedDate), updatedAt: null, reqId: job.reqId ? String(job.reqId) : null, descriptionHtml: job.description, salary: null,
    };
  }
  return null;
}

const pages = {
  kind: 'pages',
  label: 'Careers site',
  async probe() { return null; },
  async list(company) {
    const out = [];
    for (const url of company.ats.urls || []) {
      try {
        const p = await readJobPage(url);
        if (p) out.push({ ...p, companyName: company.name });
      } catch (e) {
        // One unreadable page must not close the others: count the run as failed.
        if (!/robots/.test(e.message)) throw e;
      }
      await new Promise((r) => setTimeout(r, 600));
    }
    return { postings: out };
  },
};

/* ── Google (google.com/about/careers) ───────────────────────────────────── */
// Google's results page carries its jobs in AF_initDataCallback 'ds:1'. Its
// robots.txt lets crawlers read a results page but not further pages
// ("?page=" is disallowed), so only the first page of each search is read.
// Searches: India with each early-career level, and India software roles.
const GOOGLE_SEARCHES = [
  'location=India&target_level=EARLY',
  'location=India&target_level=INTERN_AND_APPRENTICE',
  'location=India&q=software%20engineer',
  'location=India&q=data',
  'location=India&q=security',
  'location=India&q=engineer',
  'location=India&q=developer',
  'location=India&q=solutions%20engineer',
  'location=India&q=analyst',
  'location=India&q=machine%20learning',
];

function googleJobs(html) {
  const m = /AF_initDataCallback\(\{key: 'ds:1'[\s\S]*?data:(\[[\s\S]*?\]), sideChannel/.exec(html);
  if (!m) return [];
  let d;
  try { d = JSON.parse(m[1]); } catch { return []; }
  return (d[0] || []).filter(Array.isArray);
}

const google = {
  kind: 'google',
  label: 'Google Careers',
  host: 'www.google.com',
  async probe() { return null; },
  async list(company) {
    const searches = company.ats.searches || GOOGLE_SEARCHES;
    const out = new Map();
    for (const q of searches) {
      const url = `https://www.google.com/about/careers/applications/jobs/results?${q}`;
      if (!(await robotsAllows(url))) continue;
      const page = await getText(url, { timeoutMs: 25000, maxBytes: 6 * 1024 * 1024 });
      for (const j of googleJobs(page.text)) {
        const [id, title, , resp, quals, , , , , locs, about] = j;
        if (!id || !title || out.has(String(id))) continue;
        const slug = String(title).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
        const html = [about?.[1] ? `<h3>About the job</h3>${about[1]}` : '', quals?.[1] || '', resp?.[1] ? `<h3>Responsibilities</h3>${resp[1]}` : ''].join('');
        out.set(String(id), {
          externalId: String(id),
          title,
          url: `https://www.google.com/about/careers/applications/jobs/results/${id}-${slug}`,
          applyUrl: `https://www.google.com/about/careers/applications/jobs/results/${id}-${slug}`,
          locations: (locs || []).map((l) => l?.[0]).filter(Boolean),
          countryCodes: [],
          workplace: null,
          department: '',
          typeText: /INTERN/.test(q) ? 'Internship' : '',
          postedAt: null,
          updatedAt: null,
          reqId: null,
          descriptionHtml: html,
          salary: null,
          companyName: 'Google',
        });
      }
      await new Promise((r) => setTimeout(r, 1500));
    }
    return { postings: [...out.values()] };
  },
};

/* ── Oracle Recruiting careers sites (JPMorganChase, Texas Instruments…) ─── */
// The careers page loads its jobs from two documented REST resources
// (docs.oracle.com, "Recruiting CE job requisitions" and "… details").
// Config: { kind: 'oracle', host, site: 'CX_1001' } with the name in the page's
// address after /sites/; a site with a friendly name ("jobsearch") has a
// number too, given as siteNumber or read from its page. India only, by the
// site's own Locations facet. robots.txt respected.
const ORACLE_PAGE = 100;
const oracleSites = new Map(); // host/site → site number

const oraclePage = ({ host, site }) => `https://${host}/hcmUI/CandidateExperience/en/sites/${encodeURIComponent(site)}`;
const oracleApi = (host, resource, query) => `https://${host}/hcmRestApi/resources/latest/${resource}?onlyData=true&${query}`;

async function oracleSite(a) {
  if (a.siteNumber) return a.siteNumber;
  if (/^CX(_\d+)?$/.test(a.site)) return a.site;
  const key = `${a.host}/${a.site}`;
  if (!oracleSites.has(key)) {
    const { text } = await getText(`${oraclePage(a)}/jobs`, { timeoutMs: 20000, maxBytes: 3 * 1024 * 1024 });
    const n = /siteNumber["']?\s*[:=]\s*["'](CX(?:_\d+)?)["']/.exec(text)?.[1];
    if (!n) throw new Error(`the site number of ${key} was not on its page`);
    oracleSites.set(key, n);
  }
  return oracleSites.get(key);
}

async function oracleSearch(a, siteNumber, extra) {
  const finder = `findReqs;siteNumber=${siteNumber},${extra}`;
  const url = oracleApi(a.host, 'recruitingCEJobRequisitions', `expand=requisitionList.secondaryLocations,locationsFacet&finder=${finder}`);
  if (!(await robotsAllows(url))) throw new Error(`robots.txt does not allow ${a.host}`);
  const { data } = await getJson(url, { timeoutMs: 40000 });
  const r = data.items?.[0];
  if (!r) throw new Error('the careers site answered without a search result');
  return { ...r, list: listOf(r.requisitionList), facets: listOf(r.locationsFacet) };
}
// Child lists come as an array, or as { items: [...] }.
const listOf = (v) => (Array.isArray(v) ? v : v?.items || []);

const oracle = {
  kind: 'oracle',
  label: 'Oracle careers site',
  hostOf: (c) => c.ats.host,
  async probe() { return null; },
  async list(company) {
    const a = company.ats;
    const siteNumber = await oracleSite(a);
    // The site's own list of places gives the id of India; without one, every job is read and its country decides.
    const first = await oracleSearch(a, siteNumber, 'facetsList=LOCATIONS,limit=1,offset=0');
    const india = first.facets.find((f) => /^india$/i.test(String(f.Name || '').trim()));
    const where = india ? `,selectedLocationsFacet=${encodeURIComponent(india.Id)}` : '';
    const out = new Map();
    let total = null;
    for (let offset = 0; offset < 5000;) {
      const r = await oracleSearch(a, siteNumber, `facetsList=LOCATIONS,limit=${ORACLE_PAGE},offset=${offset},sortBy=POSTING_DATES_DESC${where}`);
      if (total == null) total = Number(r.TotalJobsCount) || 0;
      for (const j of r.list) {
        const second = listOf(j.secondaryLocations);
        const codes = [...new Set([j.PrimaryLocationCountry, ...second.map((s) => s.CountryCode)].filter((c) => /^[A-Z]{2}$/.test(c || '')))];
        if (!j.Id || !j.Title || (!india && !codes.includes('IN'))) continue;
        out.set(String(j.Id), {
          externalId: String(j.Id),
          title: j.Title,
          url: `${oraclePage(a)}/job/${encodeURIComponent(j.Id)}`,
          applyUrl: `${oraclePage(a)}/job/${encodeURIComponent(j.Id)}`,
          locations: [j.PrimaryLocation, ...second.map((s) => s.Name)].filter(Boolean),
          countryCodes: codes,
          workplace: oracleMode(j),
          department: [j.JobFamily, j.JobFunction].filter(Boolean).join(' · '),
          typeText: [j.JobSchedule, j.JobType].filter(Boolean).join(' '),
          postedAt: iso(j.PostedDate),
          closesAt: iso(j.PostingEndDate),
          updatedAt: null,
          reqId: String(j.Id),
          descriptionHtml: '',
          needsDetail: true,
          salary: null,
          companyName: company.name,
        });
      }
      offset += r.list.length;
      if (!r.list.length || offset >= total) break;
      await new Promise((res) => setTimeout(res, 400));
    }
    return { postings: [...out.values()] };
  },
  async detail(company, p) {
    const a = company.ats;
    const siteNumber = await oracleSite(a);
    const { data } = await getJson(oracleApi(a.host, 'recruitingCEJobRequisitionDetails', `expand=all&finder=ById;Id=%22${encodeURIComponent(p.externalId)}%22,siteNumber=${siteNumber}`), { timeoutMs: 30000 });
    const j = data.items?.[0];
    const part = (title, html) => (html ? `<h3>${title}</h3>${html}` : '');
    const html = j ? [j.ExternalDescriptionStr, part('Responsibilities', j.ExternalResponsibilitiesStr), part('Qualifications', j.ExternalQualificationsStr), part('About us', j.CorporateDescriptionStr)].filter(Boolean).join('') : '';
    if (!html) throw new Error('the job page has no description');
    return {
      ...p,
      title: j.Title || p.title,
      workplace: oracleMode(j) || p.workplace,
      typeText: [j.JobSchedule, j.JobType, j.ContractType].filter(Boolean).join(' ') || p.typeText,
      levelText: j.JobLevel || '',
      postedAt: iso(j.ExternalPostedStartDate) || p.postedAt,
      closesAt: iso(j.ExternalPostedEndDate) || p.closesAt,
      descriptionHtml: html,
      needsDetail: false,
    };
  },
};
function oracleMode(j) {
  const s = `${j.WorkplaceTypeCode || ''} ${j.WorkplaceType || ''}`.toLowerCase();
  return /hybrid/.test(s) ? 'hybrid' : /remote/.test(s) ? 'remote' : /on[-_ ]?site/.test(s) ? 'onsite' : null;
}

module.exports = { oracle, amazon, AMAZON_CATEGORIES, phenom, phenomDdo, pages, readJobPage, jobPostingsIn, postingFromPage, google, googleJobs };
