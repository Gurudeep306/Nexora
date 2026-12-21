// Jobs: readers for big companies' own careers sites (docs/jobs/README.md §4.2).
//
// These read the same public JSON the company's careers page loads in a
// visitor's browser. They are used gently (one request at a time, a pause
// between pages) and only where the company has no better source.
'use strict';

const { getJson } = require('../net');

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

module.exports = { amazon, AMAZON_CATEGORIES };
