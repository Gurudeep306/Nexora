# Jobs: fetching every role, research and design (2026-12-21)

The owner's ask (2026-12-21): make fetching jobs and putting them on the
screen "the best", show **every kind of job** a company releases (not only
computer-science roles), and give staff a way to fetch everything, one
company or one source at a time, while it all keeps running by itself.

This note records what was researched, what was measured, and the design that
follows from it. Sources are listed at the end of each part.

## 1. Where job data can come from

A company's openings live in its applicant tracking system (ATS). Most ATSs
publish the openings as JSON so the company's own careers page can show them.
These feeds are public, need no key, and are what the best job search sites
read directly (hiring.cafe reads Greenhouse, Lever, Workday, Workable and
dozens of others straight from the employers' pages).

| System | Public feed | Descriptions | Notes |
|---|---|---|---|
| Greenhouse | `boards-api.greenhouse.io/v1/boards/{slug}/jobs?content=true` | in the list | Names the company in its own data; no published limit, cache and poll gently |
| Lever | `api.lever.co/v0/postings/{slug}?mode=json` (EU: `api.eu.lever.co`) | in the list | Bare array |
| Ashby | `api.ashbyhq.com/posting-api/job-board/{slug}?includeCompensation=true` | in the list | Pay ranges when the company publishes them |
| SmartRecruiters | `api.smartrecruiters.com/v1/companies/{id}/postings` (100 a page) | one call per posting | Detail calls are the cost |
| Workable | `apply.workable.com/api/v1/widget/accounts/{slug}?details=true` | with `details=true` | A newer POST endpoint exists; v1 still answers |
| Recruitee | `{slug}.recruitee.com/api/offers/` | in the list | One host per company |
| Personio | `{slug}.jobs.personio.de/xml?language=en` | in the XML | Only when the company switched the feed on |
| Workday | `{tenant}.wdN.myworkdayjobs.com/wday/cxs/{tenant}/{site}/jobs` (POST, 20 a page) + `/job/{path}` | one call per posting | The JSON the careers page itself loads; read one request at a time |
| Oracle Recruiting | `hcmRestApi/resources/latest/recruitingCEJobRequisitions` (finder `findReqs`) | detail endpoint | Documented REST resource the Oracle careers sites call; whether a site allows it unauthenticated varies |
| SAP SuccessFactors | the career site's XML job feed and weekly sitemaps | in the feed | The feed must be switched on by the company |
| Eightfold, Phenom | official APIs need OAuth keys | — | Not usable without the company's agreement |
| Darwinbox, Keka, Zoho Recruit (common in India) | no documented public feed | — | Only by reading the careers page; one at a time, after checking its terms |
| Any careers page | schema.org `JobPosting` JSON-LD on each job page | yes | Google asks employers to mark every job page this way, and to set `validThrough` or remove the markup when a job closes, so a page that carries it is a reliable, standard source |

Rules that come from this:

- **Read the employer's own feed first** (tier 1), its careers page next (tier
  2), job boards only where their terms allow (tier 4). Never Naukri, LinkedIn
  or Indeed pages: their terms forbid automated reading.
- **Poll gently**: conditional requests (ETag / Last-Modified), one
  connection or two per host, a pause between detail calls, back off on 429
  and errors.
- **Detail calls are the cost** (SmartRecruiters, Workday): fetch the detail
  only for new or changed postings; keep the stored description for the rest.

Sources: [dev.to: Greenhouse, Lever, Ashby, Workable and SmartRecruiters endpoints](https://dev.to/datawrightlabs/greenhouse-lever-ashby-workable-smartrecruiters-job-apis-endpoints-fields-and-one-normalized-1i61),
[dev.to: Recruitee and Personio feeds](https://dev.to/jobfeedlab/pull-careers-page-jobs-from-greenhouse-lever-ashby-workable-recruitee-and-personio-into-one-feed-4080),
[Personio XML feed (Webflow integration)](https://webflow.com/integrations/personio),
[Workday cxs endpoint (scraper docs)](https://apify.com/devilscrapes/workday-jobs-scraper.md),
[Oracle recruitingCEJobRequisitions](https://docs.oracle.com/en/cloud/saas/human-resources/farws/op-recruitingcejobrequisitions-get.html),
[SAP SuccessFactors job feed KBA](https://userapps.support.sap.com/sap/support/knowledge/en/2428902),
[Eightfold API](https://apidocs.eightfold.ai/docs), [Phenom developer API](https://developer.phenom.com/card/Jobs),
[Google JobPosting structured data](https://developers.google.com/search/docs/data-types/job-posting),
[Which ATS Indian companies use](https://applycove.com/blog/ats-used-by-indian-companies/),
[HiringCafe review](https://jobright.ai/blog/hiringcafe-review-2026-features-pros-cons-and-alternatives/).

## 2. Every kind of job: job families

Keeping only CSE roles dropped most of what companies release (Swiggy listed
135 openings on 2026-12-21 and none was a software role). From now on every
opening is kept and given a **job family**, so a student can see all roles or
narrow to the ones they want.

Families follow the job-function lists the big platforms use (LinkedIn's
standardized job functions; O*NET-SOC major groups for the rest), merged where
an Indian student would not tell them apart:

| Family | Examples |
|---|---|
| Software engineering | backend, frontend, mobile, full stack, QA, embedded |
| Data and AI | data science, ML, analytics, data engineering |
| IT, cloud and security | DevOps, SRE, IT support, network, cybersecurity |
| Product | product manager, product analyst |
| Design | UX, UI, graphic, brand, motion |
| Hardware and electronics | VLSI, chip design, electronics, RF |
| Core engineering | mechanical, civil, electrical, chemical, manufacturing engineering |
| Research and science | scientists, R&D, lab |
| Sales and business development | account executive, BD, inside sales |
| Marketing | growth, performance, SEO, brand marketing |
| Customer success and support | customer success, support, service |
| Operations and supply chain | operations, logistics, procurement, warehouse |
| Finance and accounting | finance, accounts, audit, tax, treasury |
| Consulting and strategy | consultant, strategy, business analyst |
| Human resources | HR, recruiting, talent, payroll |
| Legal and compliance | counsel, compliance, risk, company secretary |
| Content, media and communications | writer, editor, PR, social media, video |
| Program and project management | program manager, project manager, PMO |
| Administration | office, executive assistant, facilities |
| Healthcare | doctor, nurse, pharmacist, clinical |
| Education and training | teacher, trainer, curriculum |
| Retail, hospitality and field | store, delivery, driver, hospitality, field staff |
| Other | anything the rules cannot place |

The classifier is rules (title first, then department), so it is fast,
explainable and tested; an opening's family is shown with the reason. "Tech
roles" (the first three families plus Hardware) stay one tap away, and the
CSE fields (`field`) still sub-divide software roles.

Sources: [LinkedIn standardized job functions](https://learn.microsoft.com/en-us/linkedin/shared/references/v2/standardized-data/functions),
[O*NET-SOC taxonomy](https://www.onetcenter.org/taxonomy.html).

## 3. What the numbers say

Measured from the 2026-12-21 probe of the 356 registry companies' own boards:
**38,612 open roles** (all kinds), 3,160 of them in India, before Workday
tenants and amazon.jobs. The biggest: SpaceX 3,583, Paytm 1,372, OpenAI 904,
Veeva 872, Delivery Hero 801. The list keeps growing as companies are added,
so the design must hold 100,000+ openings.

Limits that decide the design:

- **The server has 1 GB of memory** (Azure `Standard_B2ats_v2`, 2 GB swap).
- **The database is Turso's free plan**: 10 million rows written and 3 GB
  of sync a month; past a limit Turso blocks the database, which would take
  the whole site down, not only Jobs.

Storing every opening in Turso would cost more than the plan: touching
~40,000 rows every hour is ~29 million writes a month, and the descriptions
alone (~10 KB each) would use most of the sync allowance.

## 4. The design

### 4.1 Where the data lives

- **Job data that can always be read again from the sources** (openings,
  their sources and versions, companies, sources, runs, fetch caches) lives in
  a **local database file on the server's own disk** (store `jobs`,
  `data/jobs.db`). Reads and writes cost nothing, never touch Turso's limits,
  and are fast.
- **What people make** stays in Turso, backed up: each member's tracker,
  reports, hand-added openings (with their full form, so they can be put
  back), staff corrections and staff logos, and staff decisions about a
  company (hidden).
- Tracker rows also keep the opening's **lasting key** (source + company +
  the job's own id), so if the local file were ever rebuilt, saved openings
  find their opening again.
- On the first start, existing openings are copied from Turso into the local
  file with the same ids.

### 4.2 Keep every role

`shape()` no longer drops an opening for not being a CSE role. It gets a job
family (and a CSE `field` when it is a software role). Only openings without a
title or a safe Apply link are dropped, and the trust score still decides what
is published.

### 4.3 The fetcher

- **A queue that never stops**: every 20 seconds the fetcher fills free
  slots with the companies whose time has come, most overdue first.
- **Per-host limits**: at most a few requests at once to one job system
  (Workday and amazon.jobs one at a time), so no host sees a burst.
- **Steady, slightly adaptive schedule** (from the crawler research above):
  every company is read about once an hour; one whose openings changed in
  its last runs every 30 minutes; one quiet for a day every 2 hours; failures
  back off up to a day.
- **Cheap updates**: only new, changed and closed openings are written; the
  rest are marked seen in one statement per company.
- **Details only when needed**: detail calls only for new or changed postings,
  capped per run, so the first full read of a big company is spread over a
  few runs.

### 4.4 Staff control (Admin → Jobs → Fetching)

- **Fetch everything now**: puts every company at the front of the queue;
  a live panel shows queued, running, done and failed, with an estimate of
  the time left.
- **Fetch one company** (Run now) and **fetch one source** (all of its
  companies).
- **Pause and resume** the automatic fetching, and set how often a company is
  read.
- The last runs with what each saw, added, changed and closed.

### 4.5 On the screen

- The feed shows every role, with a **Role** filter by family (with counts)
  and a "Tech roles" quick pick; rows and the opening page name the family.
- Company pages count every role and split them by family.

## 5. The owner's decision (2026-12-21): technical roles only

After the measurements in §3 the owner chose to keep **technical roles only**:
every role would make the database large and the site slow on a 1 GB server.
What stays from this design:

- the local jobs store (§4.1), the queue with per-host limits, the adaptive
  schedule and cheap updates (§4.3), and the staff controls (§4.4);
- the job families (§2), used now to decide what is technical and to name it:
  **Software engineering, Data and AI, IT, cloud and security, Hardware and
  electronics**. A research role the CSE reader is sure about (speech
  recognition, NLP) counts as technical. Titles that surely name another
  family get no detail request at all, so non-technical roles cost one list
  entry and nothing more.

Measured on the 356 registry companies (2026-12-21, production mode, local
jobs file): the first full read of every company took about 5 minutes with 8
companies read at once, and peak memory stayed near 400 MB in a separate
process (667 MB before big boards were read incrementally).

### 5.1 Keeping the openings clean (`src/jobs/upkeep.js`)

- **Expired openings leave at once.** An opening past its last date is never
  shown (the feed checks the date) and is closed on the next sweep (every 10
  minutes). One its company stopped listing closes after two reads.
- **Old rows are deleted.** Openings closed for 60 days, and anything stored
  that is not a technical role, are deleted with their sources and versions,
  so the local file stays small. Hand-added openings are never deleted here.
- **Suspicious openings go to staff.** Every read looks for the usual signs
  of a scam or a broken posting: money asked to apply (fee, deposit,
  charges), a WhatsApp, Telegram or personal email contact, promises of daily
  income, a description under 200 characters, pay far from normal; the sweep
  adds a posting still open 150 days after it was posted and one title listed
  12 or more times by a company without requisition numbers of its own. Flagged openings wait in **Admin → Jobs →
  Check** (with a count on the tab and the overview); staff open the company's
  page and **Keep** or **Remove**. Nothing is hidden by a rule alone. A
  removal is kept in core by the opening's lasting key, so the same posting
  never comes back on a later read.
