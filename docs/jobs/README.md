# Jobs: the plan

Status: **phase 1 built on pull request 660 (not merged); see §19.** This file is the spec for the Jobs feature in a
new **Career** area. Read it before any work on Jobs. The research behind each
choice, with sources, is in [`research.md`](research.md). The owner's decisions
are in §1; questions still open for the owner are in §18.

Jobs is one place where a CSE student finds every real opening (companies,
startups, PSUs, government), sees at once whether they are eligible and how
well their resume fits, closes the gaps with Nexora lessons, applies on the
official site, and tracks every application until the result.

---

## Contents

1. [Decisions already made](#1-decisions-already-made)
2. [What makes it the best](#2-what-makes-it-the-best)
3. [Rules that are never broken](#3-rules-that-are-never-broken)
4. [Getting openings: sources](#4-getting-openings-sources)
5. [Getting openings: the pipeline](#5-getting-openings-the-pipeline)
6. [PSU and government notices](#6-psu-and-government-notices)
7. [The company list (500+) and logos](#7-the-company-list-500-and-logos)
8. [Resumes](#8-resumes)
9. [Eligibility, match and gaps](#9-eligibility-match-and-gaps)
10. [The tracker](#10-the-tracker)
11. [Status from email (phase 2)](#11-status-from-email-phase-2)
12. [Alerts and the Telegram channel](#12-alerts-and-the-telegram-channel)
13. [Pages and UI](#13-pages-and-ui)
14. [Data model](#14-data-model)
15. [Measuring accuracy](#15-measuring-accuracy)
16. [Build phases](#16-build-phases)
17. [Security and privacy](#17-security-and-privacy)
18. [Open questions for the owner](#18-open-questions-for-the-owner)

---

## 1. Decisions already made

From the owner, 2026-12-20:

| Topic | Decision |
|---|---|
| Name and place | "Jobs", in a new **Career** area of the sidebar. Free for everyone. |
| Scope | **CSE only**: software, data, ML, security, infra, IT and CSE posts in PSUs and government. Every level: internships, fresher, experienced. India, remote and abroad. |
| Sources | Official sources first (company job feeds, career pages, PSU and government notices) plus job boards that allow it. |
| Freshness | Checked every hour. Listings publish by themselves; doubtful ones are flagged for staff; closed ones move to an archive. |
| Feed | A list with a side preview. Openings you are eligible for come first. All filters, plus saved searches that alert you. |
| Opening page | The facts, the skills needed (linked to Nexora lessons), how many students applied (a count only), discussions, and Apply that opens the official site. |
| Companies | 500+ companies worldwide, each with a page and its real logo. |
| Resume | Several versions. Read by our own non-AI parser plus AI. The student checks the result on one screen before it is saved to their editable profile. |
| Match | A score per opening, the missing skills, and the Nexora lessons that close each gap. |
| Tracker | Four stages: **Saved, Applied, Selected, Rejected**. A list, with a board toggle. |
| Phase 2 | Status from email with undo, Telegram alerts, discussions, a resume score with tips. |

---

## 2. What makes it the best

Every job site has the same problems: **dead, ghost or fake listings**, **"am
I even eligible?"**, **PSU notices buried in PDFs on other sites**, **no idea
when a company hires**, and **applications lost across ten sites**. Telegram
job channels are fast but unverified and full of scams.

The owner chose five things that make Jobs better than all of them
(2026-12-20). Every phase is judged against them:

| # | Problem | What others do | What Nexora does |
|---|---|---|---|
| 1 | Ghost, dead and fake listings (studies put ghost jobs at 18–30% of all postings, research §6) | LinkedIn closes a listing after 6 months; Naukri and Telegram channels never check. | **Verified and fresh.** Read straight from the company's own job system or the body's own notice, every hour. When the company takes a role down, it leaves our feed within the hour. Every opening shows where it came from and "Checked 12 min ago on the company's site". Apply links must be on the company's own domain or its job system; anything doubtful is held for a person (§5.7, §5.8). |
| 2 | "Am I eligible, and do I fit?" | You read a 20-page PDF; a vague "match %". | **Eligibility and an explained match.** Degree, branch, batch year, CGPA or %, backlogs, GATE paper and score, age with category relaxation: Eligible, Not eligible (with the exact rule and the quote it came from) or Check. The match shows which required skills you have, which are missing, and the Nexora lessons that teach each gap (§9). |
| 3 | PSU and private jobs live apart | Separate sites, separate PDFs. | **One feed.** PSUs, government (NIC, ISRO, CERT-In…) and companies together, with GATE paper, cut-offs and past years beside the PSU ones, linked to GATE prep (§6). |
| 4 | No sense of timing | Nothing. | **Hiring timelines** from our own archive: "Atlassian opened graduate roles in August in 2025 and 2026". Follow a company and be told the day it opens. Predictions only from ≥ 2 years of our own data, and labelled as such (§13.6). |
| 5 | Applications scattered | Spreadsheets. | **Tracking with no effort.** Apply on Nexora asks "Did you apply?" on return (one tap), saved openings remind you before the last date, and result mails can move a card with Undo (phase 2, §10, §11). |

Not chosen (2026-12-20), so not planned: a shortlist-odds estimate, live JD
change alerts as a feature of their own, one-click resume tailoring, a batch
season dashboard, Nexora-verified skill proof on applications, interview
counts. (JD changes are still tracked as data, §5.8, because the page must
show the current text.)

Later and hidden: **company-specific mock online assessments** (§16, J15),
built behind a flag and not shown until the owner turns it on.

## 3. Rules that are never broken

1. **Use only sources we are allowed to use.** Public job feeds that the job
   systems publish for exactly this, company career pages that allow crawling,
   official government notices, and job boards whose API terms allow showing
   their listings (with their credit line). **Never** LinkedIn, Naukri,
   Indeed, Glassdoor, foundit, Internshala, Wellfound, Instahyre or Unstop:
   their terms forbid copying their listings. Never Telegram job channels or
   "sarkari result" style sites: they are not official. Every source has its
   terms checked and the date recorded in the source registry before it is
   switched on (§4.6).
2. **Apply always opens the official site.** We never take applications or
   pretend to be the employer.
3. **Students' personal data never goes to an outside service** (AGENTS.md).
   Resumes and emails are personal data. Any AI step on them runs on our own
   model server, or gets text with the name, email, phone, address and links
   removed first, and only after the student agrees (§8.4, §11).
4. **Free.** No paid data feeds, no paid parsers. Where the only good option
   costs money, the spec says so (§11, §18).
5. **Polite fetching.** Respect `robots.txt`, one request at a time per host,
   conditional requests (ETag / If-Modified-Since), a named bot with a contact
   page (`NexoraGuruBot/1.0 (+https://nexoraguru.in/bot)`), back off on 429.
6. **True numbers only.** Every count on a page comes from the database.
   "500+ companies" is written only once 500 are live.
7. **India's data law.** The DPDP Act 2023 and its 2025 Rules: a clear notice
   before a resume upload or mail connection, consent that can be withdrawn
   in one tap, deletion on request, and only the data the feature needs.

---

## 4. Getting openings: sources

Sources come in four tiers, best first. A company is read from the best tier
it has.

### 4.1 Tier 1: job systems' public feeds (most companies)

Most companies post jobs through an applicant tracking system (ATS). The big
ones publish a public, read-only JSON feed of a company's open jobs, made for
companies' own careers pages and for job sites. These are exact (the company's
own data), fresh (the moment a role is taken down it disappears) and cheap.

| ATS | Feed (per company slug) | Notes |
|---|---|---|
| Greenhouse | `GET boards-api.greenhouse.io/v1/boards/{slug}/jobs?content=true` | Whole board in one answer, `updated_at` per job, offices, departments. No key for reads. |
| Lever | `GET api.lever.co/v0/postings/{slug}?mode=json` (EU: `api.eu.lever.co`) | Lever's docs say published postings are public and may be read by third parties. Has `workplaceType`, `salaryRange`, `country`. Page with `skip`/`limit`. |
| Ashby | `GET api.ashbyhq.com/posting-api/job-board/{slug}?includeCompensation=true` | Whole board, `isRemote`, compensation when the company publishes it. |
| SmartRecruiters | `GET api.smartrecruiters.com/v1/companies/{id}/postings` | Docs mention an API key; check unauthenticated access before relying on it. |
| Workable | `apply.workable.com/api/v3/accounts/{slug}/jobs` | Listing lacks full description; fetch each job. |
| Recruitee | `{slug}.recruitee.com/api/offers/` | Full offers. |
| Personio | `{slug}.jobs.personio.de/xml` | XML feed. |
| Workday | `{tenant}.wd{n}.myworkdayjobs.com/wday/cxs/{tenant}/{site}/jobs` (POST, paged) | The feed the careers page itself calls; not a published API. Slow, rate limited, max ~2,000 per search: fetch gently, and only for companies with no better source. India only, by the site's own place filter. Some employers use `wd{n}.myworkdaysite.com/recruiting/{tenant}/{site}`: the same reader. |
| Oracle Recruiting | `{host}.oraclecloud.com/hcmRestApi/resources/latest/recruitingCEJobRequisitions` (100 a page) + `…JobRequisitionDetails` | Documented REST resources the careers page itself loads (`careers.js` `oracle`). India only, by the site's own Locations list; robots.txt respected; one company at a time. |
| Others to check per company | Zoho Recruit, Darwinbox, Keka, Freshteam, iCIMS, Oracle Taleo, SuccessFactors, Eightfold | Many Indian companies use these. Each gets an adapter only once at least 10 of our companies need it. |

Each adapter is one file, `src/jobs/sources/<ats>.js`, with the same shape:

```js
module.exports = {
  kind: "greenhouse",
  // Does this slug have a board? Used by the ATS detector (§7.2).
  async probe(slug) {},
  // Every open job for one company: [{ externalId, title, url, applyUrl,
  //   locations, department, updatedAt, descriptionHtml, salary, raw }]
  async list(company, { etag, lastModified }) {},
};
```

### 4.2 Tier 2: company career pages with structured data

Companies with their own careers site often mark each job with schema.org
`JobPosting` data (JSON-LD), because Google for Jobs reads it. It has the
title, `datePosted`, `validThrough`, `hiringOrganization`, `jobLocation`,
`employmentType`, `baseSalary`, `educationRequirements`, `experienceRequirements`,
`skills` and `directApply`. Google requires the markup to match the visible
page and to be removed or expired when the job closes, so it is reliable.

The Tier 2 reader: find job pages from the site's sitemap (or the careers
page's links), fetch each with a conditional request, read the JSON-LD, and
fall back to the page text only for fields it lacks. It runs only where
`robots.txt` allows.

### 4.3 Tier 3: official PSU and government notices

See §6. Notices are HTML lists and PDFs on `*.gov.in`, `*.nic.in` and the
PSU's own domain.

### 4.4 Tier 4: job boards that allow it

Only to fill gaps (mostly remote and abroad), always with the board's credit
line and link, never as the main source. Candidates (terms to be checked and
recorded before switching on; research §3):

| Board | What it adds | Conditions found |
|---|---|---|
| Arbeitnow | Europe and remote tech jobs | Free API, no key. |
| Remote OK | Remote tech jobs | Name and link Remote OK as the source with a followed link; no logo. |
| Himalayas | Remote jobs | Name and link Himalayas; don't pass on to other job sites. |
| Jobicy | Remote jobs | Credit Jobicy with a link. |
| Adzuna | India and 15+ countries | Free tier for publishing their listings with a "Jobs by Adzuna" badge; commercial use needs their agreement. Ask them first. |
| Remotive | Remote | Reportedly forbids republishing: **not used** unless they agree in writing. |

A board listing that duplicates an official one is merged into it (§5.5) and
the official link wins.

### 4.5 What we never use

LinkedIn, Naukri, Indeed, Glassdoor, foundit (Monster), Internshala,
Wellfound, Instahyre, Unstop, Cutshort, Telegram channels, aggregator blogs
and "sarkari" sites. Reasons: their terms forbid it, they are not the
official source, or both. (A US court found that hiQ breached LinkedIn's user
agreement by scraping it, and the case ended with a judgment and a ban; see
research §2.)

### 4.6 The source registry

Every source is a row an admin can see and switch (Admin → Jobs → Sources),
like the problem sources in `src/sources/index.js`:

`id, kind, tier, enabled, terms_url, terms_checked_at, terms_note, credit_line,
min_interval_min, last_run, last_ok, last_count, last_added, last_closed,
last_error, error_streak`

A source can't be switched on with an empty `terms_checked_at`.

---

## 5. Getting openings: the pipeline

```
 schedule ─► fetch ─► normalise ─► CSE filter ─► enrich ─► dedupe ─► trust ─► publish
 (hourly)   (adapter)  (fields)    (keep/drop)   (skills,   (merge)   (score)  (feed,
                                                  eligibility)                  alerts)
```

All of it runs on the main server (Azure VM in India), in the background, like
`sources.autoSyncDue` in `src/server.js`. It can later move to its own worker
process without changes, because it only talks to the database.

### 5.1 Schedule

- Every company is due once an hour. The scheduler spreads them over the hour
  (company id hash → minute), so 500 companies is ~9 a minute, not 500 at once.
- At most one request in flight per host, 4 hosts at a time overall.
- Conditional requests; a `304 Not Modified` costs nothing downstream.
- On error: retry with backoff (1, 4, 16 min), then wait for the next hour.
  After 24 failed hours, Admin → Jobs shows the source in red. **A failed fetch
  never closes openings** (§5.6).
- Turso bills every write, so a run writes only openings that are new or whose
  content hash changed (same trick as `src/sources/index.js`).

### 5.2 Normalise

Each raw posting becomes the same fields (`jobs_openings`, §14):

- **Title**: cleaned (`SDE-1 | Backend | Bangalore` → title "Software Development
  Engineer I", team "Backend", location "Bengaluru"). Title dictionary in
  `content/jobs/titles.json`.
- **Level**: internship, fresher (0–1 years), junior, mid, senior, lead,
  from the title (Intern, SDE I/II/III, Senior, Staff, Principal), the
  experience line ("0-2 years", "2025/2026 batch") and the ATS field when it has one.
- **Type**: full-time, internship, contract, apprenticeship, PPO internship.
- **Location**: city, state, country, plus remote / hybrid / on-site. City
  names matched against GeoNames `cities15000` (CC BY 4.0, stored in
  `content/jobs/places.json`), with Indian aliases (Bangalore/Bengaluru,
  Gurgaon/Gurugram, Bombay/Mumbai). "Remote (India)" keeps the country limit.
- **Pay**: min, max, currency, period. Reads "₹12–18 LPA", "12 LPA",
  "$120k–150k", "Level 10 (₹56,100–₹1,77,500)". Shown only when the source
  states it. Never guessed.
- **Dates**: posted (source), first seen (us), last date to apply
  (`validThrough`, notice last date), last checked.
- **Description**: the source HTML, cleaned to a safe subset
  (same sanitiser as posts), plus a plain-text copy for search.

### 5.3 CSE filter

Most companies post sales, HR and operations roles too; only CSE roles are
kept. Three steps, cheapest first:

1. **Title rules** (`content/jobs/cse-titles.json`): keep (software, SDE,
   developer, engineer + {backend, frontend, data, ML, platform, security,
   DevOps, SRE, QA/SDET, mobile, embedded software, firmware}, data
   scientist, analyst with SQL/Python, IT officer, Scientist B (CS),
   Executive Trainee (CS/IT)…); drop (sales, account executive, recruiter,
   HR, finance, legal, marketing, customer support…).
2. **Department and skill density**: if the title is unclear, keep when the
   department is engineering/technology or the description names ≥ 3 skills
   from the CSE skill list (§9.3).
3. **Doubtful** ones (e.g. "Solutions Consultant", "Product Analyst") go to a
   small classifier: a free model through Admin → AI models with the
   posting text only (no personal data, so this is allowed). Its answer and
   reason are stored; low confidence goes to the staff review queue.

The filter's accuracy is measured on the gold set (§15).

### 5.4 Enrich

- **Skills**: required vs preferred, from the description sections
  ("Requirements", "Must have", "Nice to have", "Bonus") using the skill
  dictionary (§9.3). Each skill keeps the sentence it came from, shown on hover.
- **Eligibility**: degree (B.E./B.Tech, M.Tech, MCA, B.Sc, any graduate),
  branches (CSE, IT, ECE, "circuit branches"), graduation years ("2026 batch",
  "graduating in 2027"), minimum CGPA or %, backlog rule, GATE paper and year,
  age limit and category relaxations, citizenship / work authorisation
  ("must be authorised to work in the US"). Each rule is stored as data
  (`jobs_rules`, §14) with the sentence it came from. Rules come from a
  rule reader (patterns for the common Indian phrasings, tested in
  `tests/jobs-eligibility.test.js`) and, for what it misses, the free model
  with the posting text. A rule we are not sure about is marked `unsure`
  and shown as "Check" instead of guessed.
- **Experience**: min and max years.

### 5.5 Dedupe

The same role appears on several sources (an ATS feed, the company's site,
a board), and companies repost the same role.

1. **Exact**: `(source, external_id)` is unique; an update replaces in place.
2. **Same company, same role**: block by company, then compare normalised
   title + location + requisition id. Same requisition id = same opening.
3. **Near-duplicates**: MinHash over 5-word shingles of the description,
   with LSH to find candidates, then exact Jaccard ≥ 0.85 and the same
   normalised title → one opening with several sources.
4. The **canonical** source is the most official one (Tier 1 > 2 > 3 > 4); its
   apply link is the one shown. Merges are recorded (`jobs_opening_sources`),
   never deleted, and staff can split a wrong merge.

Several locations of one role stay one opening with a location list (a filter
for Bengaluru still finds it).

### 5.6 Freshness and closing

States: `open`, `closing` (last date within 3 days), `closed`, `archived`.

- An opening is **closed** when it is missing from **two successful** fetches
  of its source in a row, or its last date has passed, or its apply link
  answers 404/410 twice (checked daily for Tier 2 and 4).
- A failed fetch, a timeout or an empty answer from a board that usually has
  jobs (a sudden drop of more than 50%) **never** closes anything; it raises
  an alert instead.
- Closed openings leave the feed at once and move to the archive after 7
  days. The archive is kept forever: it powers hiring timelines (§13.6) and
  "past roles" on company pages.
- A reopened role (same external id comes back) reopens the same opening.
- Every opening shows **"Checked N min ago"** and the source ("from the
  company's Greenhouse board").

### 5.7 Trust: catching fake and doubtful listings

Tier 1 and Tier 3 are the employer's own systems, so fakes are rare there.
Tier 2 and Tier 4 are checked harder. Each opening gets a trust score from
signals; at or above 80 it publishes, 50–79 publishes with staff flag, below
50 is held for staff.

| Signal | Effect |
|---|---|
| Apply link on the company's registered domain or its ATS | + |
| Source is Tier 1 or Tier 3 | + |
| Apply link on another domain, a URL shortener, a form builder or a messenger | − − |
| Asks for a fee: "registration fee", "security deposit", "training fee", "document verification charge" (English and Hindi) | hold |
| Contact is a free mail address (gmail, yahoo…) for a company that has its own domain | − − |
| WhatsApp/Telegram number, "DM to apply" | − − |
| Pay far above the role's usual range, "no interview", "100% placement" | − |
| Company not in our registry | hold (Tier 4 only) |
| PSU/government notice not hosted on that body's own domain | hold |

The phrase lists live in `content/jobs/trust.json` and are tested. Students
can report a listing; three reports hide it until staff look (same as video
explanations).

### 5.8 Data quality rules: nothing fake, nothing guessed

The owner's rule for Jobs: **nothing on these pages may be fake, invented or
out of date**. These rules are enforced in code and tests, not by care alone.

1. **Every fact has a source.** Each stored field keeps where it came from
   (source id, URL, the quote or JSON path, fetched at). The page can show
   the source of any fact; a fact without one is not shown.
2. **Never fill a gap with a guess.** No estimated pay, no "typical"
   eligibility, no inferred experience, no AI-written company blurbs. If the
   source doesn't say it, the page doesn't either. AI may only *find* a value
   in the source text, and its answer is kept only when the quoted text is
   found word for word in the source (§5.4).
3. **The employer's words are never changed.** Cleaning removes formatting
   only; a test checks that the words of the source survive (§13.3). Titles
   are normalised for search and filters, but the page shows the employer's
   own title.
4. **Only live openings in the feed.** An opening is shown as open only
   while its source last listed it within 2 hours (Tier 1), or its notice's
   last date hasn't passed (Tier 3), or its page answered within 24 hours
   (Tier 2, 4). Otherwise it shows "Checking…" or leaves the feed, per §5.6.
5. **Only real companies.** A company enters the registry with its official
   domain, checked by a person once, and every opening must belong to a
   registered company. Tier 4 listings from unknown employers are held.
6. **Changes are kept.** Each change to an opening's text or facts is a new
   version (`jobs_opening_versions`), so "Updated 14 Dec" and "What changed"
   are exact, and a later dispute can be checked.
7. **Counts are real.** "500+ companies", "1,240 open roles", "38 students
   applied" are live database counts (like `lib/siteCounts`), never
   rounded up, and hidden when too small to be meaningful.
8. **People check what machines doubt.** Anything below the trust or
   confidence bars goes to the staff review queue with the source beside the
   extracted fields; the reviewer accepts, fixes or rejects, and the fix is
   recorded so the rules can learn from it.
9. **Mistakes are fixed fast and in the open.** "Report a problem" on every
   opening and company; reports reach the queue at once; a corrected
   opening shows "Corrected on …".
10. **Accuracy is measured** on gold sets and shown in Admin (§15). A
    release that lowers any bar fails CI.

---

## 6. PSU and government notices

These matter most to Nexora's GATE students and are the hardest to get right,
so they get their own reader and a human check.

### 6.1 Who to watch (CSE-relevant recruiters)

Each is a registry row with its official careers page. The list is checked
against the bodies' own sites when it is built; recruitment rules change
every year (several PSUs moved from GATE to their own tests), so the page
shows the **current year's notice**, never last year's rule.

- **Through GATE CS (historically or currently)**: NTPC, POWERGRID, GAIL,
  NPCIL, ONGC, IOCL, BHEL, BEL, ECIL, NLC India, HPCL, BPCL, Coal India,
  AAI (Junior Executive IT), NIC (Scientist B), CERT-In (Scientist B),
  NIELIT, MeitY bodies, BARC (OCES/DGFS).
- **Own exams for CSE**: ISRO (ICRB Scientist/Engineer SC, CS), DRDO
  (CEPTAM, RAC), C-DAC, C-DOT, CDAC-ACTS, SAMEER, Indian Navy and Army
  technical entries, bank IT officers (IBPS SO IT, SBI SO), RBI IT posts,
  state PSCs' IT posts, Railways (CRIS).

### 6.2 The notice reader

1. **Watch** each body's notices page every hour: fetch, keep only the list
   of links and titles, hash it. A changed hash means a new notice.
2. **Pick** new links whose title mentions recruitment, advertisement,
   engagement, Executive Trainee, Scientist, Engineer, IT, Computer.
3. **Read** the PDF with `unpdf` (already a server dependency; the GATE PDF
   reader `src/sources/pdf-statement.js` shows how lines and sections are
   rebuilt from positioned text). Scanned PDFs (no text layer) go straight
   to staff.
4. **Extract** advert number, posts and disciplines (keep only if CS/IT/CSE
   or "any engineering" is named), vacancies by category, GATE paper and
   year, qualifying marks, age limit and relaxations, fee and exemptions,
   pay level, opening and closing dates, selection steps, official apply
   link. Rules first (these notices are very regular), the free model for
   gaps (public document, no personal data).
5. **Check**: dates must parse and be in order, the apply link must be on
   the body's domain, the PDF must come from the body's domain. All pass →
   publish. Anything else → staff queue with the PDF beside the fields.
6. **Show** on the opening: the original PDF link, the vacancy table, the
   cut-offs and the number of posts from earlier years (from our archive and
   the bodies' published results), and links to Nexora's GATE CS prep.

Because there are only tens of such notices a month, a one-tap staff check on
anything unusual keeps them close to 100% right.

---

## 7. The company list (500+) and logos

### 7.1 The registry

`content/jobs/companies.json`, one entry per company, checked by
`tests/jobs-companies.test.js`:

```json
{
  "id": "razorpay",
  "name": "Razorpay",
  "domain": "razorpay.com",
  "kind": "startup",               // product, startup, service, bank-fintech, faang, psu, government, research
  "hq": "IN",
  "india": ["Bengaluru"],
  "ats": { "kind": "lever", "slug": "razorpay", "checkedAt": "2026-12-21" },
  "careers": "https://razorpay.com/jobs/",
  "about": "…one plain line…",
  "size": "1000-5000",
  "founded": 2014,
  "tags": ["fintech", "payments"]
}
```

(The ATS of each company above is an example; the detector fills the real one.)

Target groups, built in this order (each counted only when live):

1. Product companies hiring CSE in India (FAANG-scale, big product, SaaS).
2. Indian startups and unicorns (fintech, commerce, SaaS, AI).
3. Service and consulting (TCS, Infosys, Wipro, HCLTech, Tech Mahindra,
   Accenture, Capgemini, Cognizant, LTIMindtree…), many on Workday or their
   own portals.
4. Banks, fintech and trading firms with tech roles.
5. PSUs and government bodies (§6.1).
6. Global remote-first and abroad (US, EU, Singapore, Japan, Gulf) that hire
   from India or sponsor visas.

### 7.2 The ATS detector

`scripts/jobs/detect-ats.mjs <domain>`: opens the careers page, looks for
links to known ATS hosts (`boards.greenhouse.io`, `jobs.lever.co`,
`jobs.ashbyhq.com`, `myworkdayjobs.com`, `apply.workable.com`,
`*.recruitee.com`, `*.jobs.personio.de`, `careers.smartrecruiters.com`,
`zohorecruit`, `darwinbox`, `keka`…), then probes each adapter's `probe(slug)`
with likely slugs. It writes the result into the registry with the date.
A weekly job re-runs it for companies whose feed failed or went empty
(companies switch ATS).

### 7.3 Logos

The owner asked for real logos from a logo service, stored on our side.
What the terms allow:

- **Clearbit's free logo URL shut down in December 2025.**
- **Logo.dev**: free tier needs a visible "Logos provided by Logo.dev" link
  for commercial use, and its fair-use rules forbid bulk downloading and
  proxying.
- **Brandfetch**: free, no credit line, but hotlink only; caching needs a
  custom deal.

So storing 500 logos from either service breaks their terms. The plan:

1. **The company's own icon, from its own site** (the `apple-touch-icon`,
   the SVG/PNG icon in its web manifest, or `og:logo`), fetched once and
   stored in the files store, re-checked monthly. This is the company's own
   published mark, at no cost and without a third party.
2. **Simple Icons** (CC0 SVGs, 3,000+ brands, many tech companies) for a
   clean single-colour mark where it has one, drawn in the brand colour it
   lists.
3. **Brandfetch hotlink** as a fallback for the rest, with our client id, as
   their terms allow. Their image is loaded by the browser, so the student's
   browser contacts Brandfetch; that is disclosed in the privacy page.
4. A neutral tile with the company's initial if all fail.

Logos are trademarks: shown only to identify the company, never altered,
never implying endorsement (a line on the Jobs about page says so).

---

## 8. Resumes

### 8.1 Upload and versions

- PDF or DOCX, up to 5 MB, up to 10 versions per student, each with a name
  ("SDE", "Data", "PSU biodata") and one marked default.
- The file goes to the **files** store (chunks, like uploads); the parsed
  result goes to `jobs_resumes` (core). The student can download or delete
  any version; delete removes the file and the parsed data.
- Before upload, a short notice: what is read, why, who sees it (no one but
  the student; staff only if they report a parsing problem), how to delete.

### 8.2 The non-AI parser (runs first, always)

Built on the approach of OpenResume's parser (open source, runs in the
browser on pdf.js), extended for Indian resumes. The file is parsed **in the
student's browser** first (the client already ships `pdfjs-dist`), so the
resume text need not leave the device for the non-AI result; the server
repeats it with `unpdf` to confirm and for DOCX (via the document XML).

1. **Text with positions**: every text item with x, y, width, font size, bold.
2. **Layout**: detect columns (a vertical gap shared by most lines) and read
   each column top to bottom; join items into lines by y; lines into blocks
   by gaps.
3. **Sections**: a line is a heading when it is short, bold or larger or all
   caps, and matches the heading dictionary (Education, Academic Details,
   Experience, Internships, Projects, Technical Skills, Achievements,
   Positions of Responsibility, Certifications, Publications, Coursework,
   Extra-curricular…; in `content/jobs/resume-headings.json`).
4. **Fields**, each with a confidence:
   - Contact: email, phone (Indian formats +91, 10 digits), city, links
     (LinkedIn, GitHub, LeetCode, Codeforces, CodeChef, portfolio).
   - Education rows: institute, degree, branch, start–end years, and the
     score with its **scale**: "CGPA 8.72/10", "8.72 CGPA", "SGPA",
     "GPA 3.6/4", "87.4%", class 10 and 12 boards with percentage. The scale
     is never guessed: a bare "8.7" under a B.Tech line is read as /10 only
     when no % sign and value ≤ 10.
   - Experience: company, role, dates (every Indian and global date form:
     "May'24", "05/2024", "May 2024 – Present"), location, bullet points.
   - Projects: name, link, tech stack (from the skill dictionary), bullets,
     dates.
   - Skills: grouped lists ("Languages:", "Frameworks:"), plus skills found
     in bullets.
   - Achievements: ranks (JEE, GATE AIR, contest ranks), ratings (Codeforces
     1650, LeetCode Knight), hackathons.
5. **Cross-checks**: dates in order, one degree per education row, CGPA in
   range for its scale, email and phone valid.

### 8.3 The AI parser (runs second, when allowed)

- Sees the **same text with personal details removed** (name, email, phone,
  address, profile links replaced by placeholders) and returns the same JSON
  shape with a short quote from the text for every value.
- Runs on Nexora's **own model server** (the model farm or the free Oracle
  coder server) when it is up. Using an outside free provider instead needs
  the student's explicit "yes" on the upload screen, and still gets only the
  redacted text. If neither is available, the non-AI result stands alone.
- Its output is checked: every value must appear in the text (the quote is
  found), dates parse, scores fit their scale. A value that fails is dropped.

### 8.4 Merging and the review screen

- Per field: when both agree, high confidence. When they disagree, the
  value whose quote is found and that passes the checks wins; a tie shows
  both to the student.
- **The review screen**: the resume on the left (page images from pdf.js),
  the parsed fields on the right; hovering a field highlights where it came
  from. Low-confidence fields are marked "Please check". Nothing is saved
  until the student presses Save.
- Saved data fills the **profile's career section** (`pages/ink/ProfileInk.tsx`
  gains a Career tab: education, experience, projects, skills, links),
  editable any time, and private by default. The student chooses which parts
  are public on their profile.

### 8.5 Accuracy target

Measured on the resume gold set (§15): contact, education and scores ≥ 98%
field accuracy; experience and projects ≥ 93%; skills recall ≥ 95%. Published
research puts layout-aware AI pipelines around 0.95 field-level F1; ours adds
the student's own review, so what is saved is what they confirmed.

### 8.6 Later (phase 2)

- Scanned resumes: OCR in the browser (Tesseract.js) before the same parser.
- **Resume score and tips**: plain checks (one page for freshers, a number in
  each bullet, links that work, skills that match openings you saved), plus a
  tailored version per opening that only reorders and highlights, never invents.

---

## 9. Eligibility, match and gaps

### 9.1 Eligibility (hard rules)

For each opening's rules (§5.4) against the student's profile:

- **Eligible**: every rule passes.
- **Not eligible**: shows the first failing rule in words ("Needs CGPA 7.5;
  your profile has 7.1", "For 2026 graduates; you graduate in 2027").
- **Check**: a rule we couldn't read, or the profile lacks the field ("Add
  your graduation year").

The feed sorts Eligible first (owner's choice), then by match.

### 9.2 Match score (0–100, explained)

```
score = 60 × required-skill coverage
      + 15 × preferred-skill coverage
      + 15 × experience fit (years within range = 1, each year short −0.25)
      + 10 × preference fit (location / remote / type the student chose)
```

Skill coverage counts partial credit through the skill graph (knowing
Next.js gives part of React; React gives part of JavaScript). Weights are
in `content/jobs/match.json` and tuned on the gold set (§15). The opening page
shows each part, never just a number.

### 9.3 The skill dictionary

`content/jobs/skills.json`: ~1,500 CSE skills with aliases ("JS",
"Javascript", "ECMAScript"; "k8s"), a parent ("Django" → "Python",
"Web frameworks"), and the Nexora places that teach it. Seeded from ESCO's
ICT skills (CC BY 4.0) and O*NET's technology skills (CC BY 4.0), cut to CSE,
with credits. Matching is whole-word and case-aware ("Go" the language only
in a skills context; "C" only as a listed item). Tested on the gold set.

### 9.4 Gaps to Nexora lessons

- Each skill maps to Nexora places: Courses subjects and lessons
  (`content/courses/_tree.json`), DSA chapters, Engineering modules, GATE
  subjects, language course topics, problem tags
  (`content/jobs/skill-map.json`). A test checks the map against the real
  tree so it never links a lesson that doesn't exist, and a skill with no
  Nexora lesson shows no link rather than a loosely related one.
- A gap shows "Learn it on Nexora: <lesson>, <lesson>". The score is
  computed from the student's profile, so it changes only when the profile
  does.

---

## 10. The tracker

- **Stages** (owner's choice): Saved → Applied → Selected / Rejected.
- **Timeline events** inside Applied, without extra stages: online test,
  interview round N, HR, offer, each with a date and a note (private to the
  student).
- **Adding**: Save from the feed; Apply opens the official site in a new tab
  and, on return, asks "Did you apply?" (one tap → Applied). Openings from
  outside Nexora can be added by pasting their link (read through the same
  adapters when the host is known).
- **Views**: a list (default, sortable) and a board (drag between stages,
  keyboard moves too). Reminders: "Last date tomorrow" for Saved, "No news
  for 3 weeks" nudges for Applied.
- **Applied count on openings** (owner's choice: the count only): "38 Nexora
  students applied", from trackers at stage Applied or later, shown only
  when ≥ 5 so no one can be singled out. Never names.
- Every change is through `lib/mutate.ts` (optimistic, Idempotency-Key, Undo).

---

## 11. Status from email (phase 2)

The owner wants status to move by itself when students allow it, or to be
set by hand.

### 11.1 The honest constraint

Reading Gmail through Google's API needs a **restricted scope** (even
`gmail.metadata` is restricted). Every app that stores or processes that data
on its servers must pass Google's verification **and a yearly CASA security
assessment by an approved lab**. Reported costs run from about $500 to
$4,500 a year (more if a full penetration test is required), and it takes
weeks. Microsoft's Outlook API (Graph `Mail.Read`) has no such fee but
needs publisher verification for a multi-tenant app, and college mail admins
may block consent.

### 11.2 The free way (recommended for phase 2): forward only job mails

Each student gets a private address, `<random>@in.nexoraguru.in`. On the
Connect screen we show the exact steps for a **Gmail filter** (and an Outlook
rule) that forwards **only** mails from the companies they applied to, or with
words like "application", "interview", "assessment", "offer". So:

- Nothing else in their mailbox is ever seen; they choose the filter, and
  can stop it any time in Gmail.
- No Google verification and no yearly fee.
- Gmail sends a confirmation code to the forwarding address; we show that
  code to the student on the Connect screen, so setup is one copy-paste.

Inbound mail is received by Cloudflare Email Routing → an Email Worker (free
tier) that posts it to our server, or by a small SMTP receiver on the VM.
The mail is read, the result kept, and the mail itself deleted within 24 hours.

### 11.3 Reading a mail

1. Match the sender's domain (and ATS sender domains like
   `greenhouse-mail.io`, `hire.lever.co`, `ashbyhq.com`) to a company in the
   student's tracker.
2. Classify: received, online test, interview invite, rejected, offer, other.
   Rules first (common phrasings: "we will not be moving forward",
   "unfortunately", "pleased to offer", "next steps", "assessment link");
   then the model on our own server for the rest, with the student's details
   removed.
3. **Never move a stage silently.** A suggestion appears ("Looks like
   Swiggy rejected this. Move to Rejected?") with Undo; when the student turns
   on "Apply automatically", it moves and shows Undo for 7 days.
4. Precision first: a mail is only acted on at ≥ 0.95 confidence on the
   gold set; otherwise it is shown as "New mail from Swiggy" with no move.

### 11.4 Gmail sign-in later

If Jobs grows and the owner decides to pay for the yearly assessment, the
same reader can run on Gmail's API with the narrowest scope. Not planned
until the owner decides (§18).

---

## 12. Alerts and the Telegram channel

- **Saved searches**: any filter set can be saved and alert by push (the free
  Web Push in `src/push.js`), the daily email digest (`src/email-digest.js`)
  and in-app. Matched every hour after the fetch run.
- **Follow a company**: alert the day it posts a CSE role.
- **Last-date reminders** for Saved openings.
- **Nexora Jobs on Telegram** (phase 2): a public channel the owner creates,
  with our bot as admin. New openings that pass trust ≥ 80 are posted in
  batches (Telegram limits bots to about 20 messages a minute in a group or
  channel), one message per opening: title, company, eligibility line, last
  date, a link to the Nexora page (not straight to the apply link, so the
  "Checked … ago" and trust info are seen). Separate channels for PSU/govt and
  internships if volume needs it. Later, a personal bot that sends a student
  their own saved-search matches after they link it from Settings.

---

## 13. Pages and UI

The Career area joins the shell's areas (`components/shell/nav.ts` `AREAS`,
`g j` to go there, voice "open jobs" / "naukri dikhao"), with its own area
colour (proposed Radix **teal**, added to `components/ink/areas.ts` and
contrast-tested in `tests/ink-premium.test.js`). Everything is Nexora Ink and
the premium kit (`pm-card`, `StatCard`, `Section`), built from researched
published components per AGENTS.md, light and dark, 360 px with no sideways
scroll, keyboard and reduced motion. Each page gets a research note in
`docs/redesign/polish/research/` before it is built.

| Address | Page |
|---|---|
| `/jobs` | **Feed**: search, filter rail (left), list (middle), preview (right). On a phone: list, then the opening full screen. |
| `/jobs/<id>-<slug>` | **Opening** |
| `/jobs/companies`, `/jobs/companies/<id>` | Company directory and **company page** |
| `/jobs/tracker` | **Tracker** (list / board) |
| `/jobs/resume` | **Resumes**: versions, upload, review screen |
| `/jobs/alerts` | Saved searches, followed companies, Telegram link |
| `/jobs/psu` | A view of the feed preset to PSU and government, with the GATE calendar |
| Admin → Jobs | Sources, companies, review queue, merges, accuracy, reports |

Addresses are built by one helper (`jobHref`), like `subjectHref`.

### 13.1 Look and feel: premium and professional

The bar is the best product pages (Linear, Stripe, GitHub), not job boards.
Rules for every Jobs page:

- **Calm and dense with facts, never cluttered.** Neutral `pm-card`s on the
  page, colour only for the area accent, the one primary button and state
  (Eligible jade, Not eligible ruby, Check amber, Closing soon amber). No
  badges for decoration, no "HOT", no stars, no emoji, no gradients.
- **Type does the work.** Titles in the reading face at the size of a
  lesson heading; facts in a two-column definition grid (label muted, value
  primary); numbers in tabular figures so lists line up.
- **Logos** sit in a fixed 40 px rounded tile (24 px in lists) with the
  same inner padding, on a neutral ground in both modes, so a white logo
  never vanishes in light mode and a black one never vanishes in dark. SVG
  first; raster logos only at 2× size or larger; never stretched.
- **Every state designed**: loading skeletons shaped like the real rows
  (`components/page/Skeletons`), an empty feed that says what to change
  ("No internships in Pune this week. Try remote, or follow 5 companies"),
  errors inline with Retry (`ErrorRow`), and closed openings shown greyed
  with "Closed on 12 Dec" when reached from an old link.
- **Speed is part of quality**: the feed answers in < 200 ms on the server
  (indexes on status, posted, company, type, level, country; facets cached
  for 5 min), the list is virtualised past 100 rows, the preview loads with
  the row's data at once and fills the rest. It must stay inside the
  performance budget (`npm run ink:budget`).
- **Motion explains, never decorates**: the preview slides in from the list
  (≤ 180 ms), a tracker card moves to its new column; nothing moves under
  reduced motion.
- **Phones are first-class**: filters in a bottom sheet with the count of
  results on its button, the opening page in one column with Apply fixed at
  the bottom, no sideways scroll at 360 px.
- **Words**: sentence case, plain, true. "Apply on Razorpay's site", not
  "Apply now!". Every number on a page comes from the database.
- Each page is designed from researched, published components (shadcn/ui
  blocks, Radix, coss ui…) with the source and licence named in the pull
  request, screenshots in light, dark and 360 px, and the owner approves
  the look of the feed and the opening page before the rest is built (J4).

### 13.2 Feed

- Search box (ledger-line style) over title, company, skills; ⌘K finds
  companies and openings too (`lib/lessonSearch.ts` index gains them).
- Filters: type (internship / full-time / PSU / govt), level, experience
  years, location (city, country, remote, hybrid), pay (only openings that
  state it), company kind, company, skills, eligible only, match ≥ N,
  posted within, last date within, GATE required, batch year, source tier.
  Filters live in the address (`?type=intern&loc=bengaluru`) so any view can
  be shared or saved. Each filter value shows its count; a value with 0
  results is shown disabled, never hidden, so the filter list doesn't jump.
- Sort: Eligible first then match (default), newest, closing soonest, pay.
- Each row, two lines: logo · **title** · company · eligibility chip on the
  first; location · level · pay if stated · "Closes in 2 days" or "New" ·
  "Checked 12 min ago" on the second. The match score sits at the right as a
  number with a thin bar.
- Preview (right, wide screens): the opening page's header, fit and key
  facts, with Save and Apply; "Open full page" for the rest. Keyboard: `j`/`k`
  move, `s` saves, `o` opens, `a` applies.

### 13.3 The opening page and the job description

The job description is the heart of the page. Most sites dump the
employer's HTML as is: walls of text, broken bullets, a dozen fonts. Jobs
shows **every part of it, in full, in one consistent structure**, without
changing a word.

**How the description is structured** (in the pipeline, `src/jobs/jd.js`):

1. Clean the source HTML to a safe subset (headings, paragraphs, lists,
   bold, italics, links, tables); drop inline styles, fonts, colours, empty
   elements, tracking pixels and "Apply now" buttons that duplicate ours.
   Fix the common breakages: bullets typed as "•" or "-" become real lists,
   lines in ALL CAPS or ending in ":" that stand alone become headings,
   `&nbsp;` runs and double line breaks collapse.
2. **Split into sections** by its headings, and map each heading to a
   standard section with a heading dictionary
   (`content/jobs/jd-headings.json`, tested):
   About the company · About the role · What you'll do · What we're looking
   for (required) · Nice to have · Tech stack · Eligibility · Pay and
   benefits · Location and work mode · Hiring process · How to apply ·
   Other. A heading we don't recognise keeps its own words under Other, in
   its original place. **Nothing is dropped or reworded**; the original
   heading is kept beside the standard one where they differ.
3. Keep the **original** too: a "View as posted" switch shows the cleaned
   source exactly in its own order, and a link opens it on the company's
   site.
4. The pipeline tests: every word of the source's text appears in the
   structured version (a test compares the word multisets), and the gold
   set checks the section mapping (≥ 97%).

**The page, top to bottom**:

1. **Header**: logo, title, company (links to its page), location(s), work
   mode, type, level, pay if stated, posted date and last date to apply.
   **Apply on <company>'s site** (the one primary button; it shows the
   destination domain), Save, Share (the existing ShareSheet).
2. **Your fit** (signed in): eligibility with the failing or unsure rule and
   the quote it came from; the match score with its four parts; required
   and nice-to-have skills as two lists, each skill marked have / missing,
   and under each missing one the Nexora lessons that teach it. Signed out:
   "Sign in to check your eligibility" in the same space, so the layout
   doesn't jump.
3. **Key facts**: a definition grid of everything the source states, each
   with its source: experience, education, branches, batch, CGPA or %,
   GATE paper, age, pay, bond or service agreement, locations, openings
   count, last date. A fact the source doesn't state is **left out**, never
   shown as "Not disclosed" guesses or filled from elsewhere.
4. **On this page**: a small contents list of the description's sections
   (sticky on wide screens, like the lesson reader's "On this page").
5. **The description**, section by section, in the reading face at reading
   width (`--nr-col`), lists as real lists, tables as tables, skills named in
   the text subtly underlined with a hover card (have / missing / where to
   learn).
6. **For PSU and government**: the vacancy table by category (UR, EWS, OBC,
   SC, ST, PwBD), GATE paper and qualifying marks, age limits and
   relaxations, fee and exemptions, pay level and scale, selection steps
   with dates, important dates as a timeline, past cut-offs, and the
   **original notice PDF** (opens in the browser's viewer, with the page
   our figure came from).
7. **Trust line**: "From Razorpay's Lever board · First seen 3 Dec · Checked
   12 min ago", and if the description changed since first seen, "Updated
   14 Dec" with a "What changed" link that shows the old and new text side
   by side. "Report a problem".
8. **Students**: "38 Nexora students applied" (≥ 5 only); discussion in
   phase 2.
9. **More**: this company's other open CSE roles, and similar openings.

The page publishes `JobPosting` JSON-LD for search engines with the official
apply link, so Google may show the opening and send students to Nexora.

### 13.4 Company page

Header with logo, name, one-line about, size, founded, headquarters and
Indian offices, website, Follow. Then open CSE roles (same rows as the
feed), the hiring timeline (§13.6), past roles from the archive by year, and
for PSUs the recruitment history (notices, posts and cut-offs per year).
Discussion in phase 2. Facts about the company come only from the company
itself or public registries, each with its source; nothing is estimated.

### 13.5 Tracker

List with columns stage, opening, company, applied on, last update, next
step; the board toggle; a side panel with the timeline and notes. An opening
that closes while Saved shows "Closed before you applied".

### 13.6 Hiring timeline

From the archive: for each company, the months it opened internship and
graduate roles in past years, drawn as a 12-month strip per year (Nexora
Motion's `timeline` kind, so it follows the figure grammar). "Usually opens
in August" is written only from ≥ 2 years of our own data, and the page says
it is based on what Nexora saw. Before that, it shows only the years we have.

---

## 14. Data model

Tables in the **core** store unless noted (no statement joins two stores,
`docs/ops/DATA_SPLIT.md`). Created in `src/jobs/schema.js`.

```
jobs_sources          id, kind, tier, enabled, terms_url, terms_checked_at, terms_note,
                      credit_line, min_interval_min, last_run, last_ok, last_count,
                      last_added, last_closed, last_error, error_streak
jobs_companies        id, name, domain, kind, hq, about, size, founded, careers_url,
                      ats_kind, ats_slug, ats_checked_at, logo_upload_id, logo_source,
                      tags (json), followers, updated_at
jobs_openings         id, company_id, title, title_norm, team, level, type,
                      locations (json), remote, country_codes (json),
                      pay_min, pay_max, pay_currency, pay_period,
                      exp_min, exp_max, posted_at, first_seen, last_seen, last_checked,
                      closes_at, status, trust, trust_reasons (json),
                      apply_url, canonical_source, description_html, description_text,
                      content_hash, minhash (blob), is_psu, gate_paper, notice_pdf_url,
                      review_state, created_at, updated_at
jobs_opening_versions opening_id, version, changed_at, fields (json), description_html,
                      content_hash          (every change kept, §5.8)
jobs_opening_sources  opening_id, source_id, external_id, url, first_seen, last_seen
                      UNIQUE(source_id, external_id)
jobs_skills           opening_id, skill_id, required (0/1), quote
jobs_rules            opening_id, kind (degree|branch|batch|cgpa|percent|backlogs|gate|age|
                      citizenship|other), op, value (json), quote, unsure (0/1)
jobs_resumes          id, user_id, name, is_default, upload_id, parsed (json),
                      parser_version, confidence (json), consent_ai (0/1),
                      created_at, updated_at
jobs_profile          user_id, education (json), experience (json), projects (json),
                      skills (json), links (json), prefs (json), public_parts (json),
                      updated_at
jobs_tracker          id, user_id, opening_id NULL, external_url NULL, title, company_id,
                      stage, applied_at, next_step, notes, resume_id, updated_at
jobs_tracker_events   id, tracker_id, kind, at, note, source (manual|mail|apply)
jobs_saved_searches   id, user_id, name, query (json), channels (json), last_sent_at
jobs_follows          user_id, company_id
jobs_reports          opening_id, user_id, reason, at
jobs_mail_links       user_id, address, verified_at, auto_apply (0/1), created_at   (phase 2)
jobs_mail_events      id, user_id, tracker_id, sender_domain, kind, confidence,
                      suggested_stage, decided (accepted|undone|ignored), at  (phase 2;
                      no mail body stored)
```

Other stores:

- **cache**: `jobs_fetch_cache` (source, url, etag, last_modified, body hash)
  and the raw answer of the last fetch per company, for debugging; rebuildable.
- **logs**: `jobs_runs` (each fetch: source, company, status, counts, ms),
  `jobs_trust_log`.
- **files**: resume files and logos (through the existing uploads chunks).

### 14.1 APIs (in `src/routes/jobs.js`)

```
GET  /api/jobs                     feed (filters in query), sorted eligible → match
GET  /api/jobs/:id                 opening + fit for the signed-in student
GET  /api/jobs/companies[/:id]
GET  /api/jobs/facets              counts for filters
POST /api/jobs/:id/report
GET|POST|PATCH|DELETE /api/jobs/tracker[/:id]        (Idempotency-Key)
POST /api/jobs/tracker/:id/events
GET|POST|DELETE /api/jobs/resumes[/:id]   POST /api/jobs/resumes/:id/parse
GET|PUT /api/jobs/profile
GET|POST|DELETE /api/jobs/searches[/:id]   POST|DELETE /api/jobs/follow/:companyId
admin: /api/admin/jobs/sources, /companies, /review, /merges, /accuracy
```

Guests may browse the feed and openings (good for search engines: each
opening page carries its own `JobPosting` JSON-LD pointing to the official
apply link, `directApply: false`); fit, tracker and resumes need an account.

---

## 15. Measuring accuracy

"Most accurate" is measured, not claimed. Admin → Jobs → Accuracy shows each
number, and CI runs the fixtures.

| Gold set | Size | Measures | Bar |
|---|---|---|---|
| Openings (hand-labelled, across all tiers and 50+ companies) | 300 | CSE filter precision/recall; level, type, location, pay, experience, eligibility rules, skills | filter precision ≥ 98%, recall ≥ 95%; each field ≥ 95% |
| PSU notices (past 3 years) | 60 | every extracted field vs the PDF | ≥ 99% after staff check, ≥ 90% before |
| Duplicates (pairs) | 500 | merge precision / recall | precision ≥ 99% (a wrong merge is worse than a missed one) |
| Resumes (students' with consent, plus synthetic made from templates; Indian formats, one and two columns) | 150 | field accuracy per §8.5 | §8.5 |
| Result mails (anonymised) | 300 | classifier precision per kind | ≥ 95% precision for rejected/offer |
| Fake listings (from scam reports and the EMSCAD research set, adapted) | 200 | trust hold rate | ≥ 95% held |

Live health, checked hourly: share of companies fetched OK in the last 24 h
(≥ 98%), median "last checked" age (≤ 60 min), openings closed by the
source within 2 hours of disappearing, apply links that work (≥ 99% on a
daily sample), staff queue size.

Fixtures for every adapter (`tests/fixtures/jobs/<ats>/*.json`) keep tests
offline; a weekly workflow (like "Engineering live probes") checks the real
feeds and opens an issue when a format changes.

---

## 16. Build phases

One pull request per step, each finished fully (tests, typecheck, build, site
crawl, screenshots in light, dark and 360 px), in this order.

**Phase 1: the feed** (Career area live)

| Step | What | Done when |
|---|---|---|
| J1 | Schema, source registry, the scheduler, Greenhouse/Lever/Ashby adapters with fixtures | 50 companies fetched hourly on staging; tests pass offline |
| J2 | Normaliser, CSE filter, dedupe, closing rules, trust score | gold-set bars for filter and merge met |
| J3 | Company registry to 200, ATS detector, logos (§7.3), more adapters (SmartRecruiters, Workable, Recruitee, Personio, Workday) | 200 companies live, each with a logo |
| J4 | Feed, opening page with the structured job description (§13.3), company page (guest view), Admin → Jobs | site crawl clean; JD word test passes; owner approves the look |
| J5 | PSU and government reader with the staff queue; `/jobs/psu` | every current CSE PSU notice on the site, PSU gold set met |
| J6 | Tier 2 JSON-LD reader; Tier 4 boards whose terms are confirmed | 500+ companies live (the number on the page is real) |

**Phase 2: you and the jobs**

| Step | What |
|---|---|
| J7 | Resume upload, both parsers, review screen, profile Career tab |
| J8 | Skill dictionary, eligibility, match score, gaps to lessons |
| J9 | Tracker (list + board), Apply → "Did you apply?", counts on openings |
| J10 | Saved searches, follows, alerts (push, digest, in-app); hiring timelines on company pages (archive kept since J1) |

**Phase 3: the rest of the owner's phase 2**

| Step | What |
|---|---|
| J11 | Status from email by forwarding (§11.2), with suggestions and Undo |
| J12 | Telegram channel posting; personal bot |
| J13 | Discussions on openings and companies (Community posts with a `job_id` or `company_id`) |
| J14 | Resume score and tips; scanned-resume OCR |
| J15 | **Hidden, behind a flag**: company-specific mock online assessments. A timed test on a company page that follows that company's real assessment pattern (topics, difficulty, time), drawn from Nexora's Practice bank. Patterns come only from evidence we can cite (the company's own published process, or many students' reports), never invented. Built and tested, shown only when the owner turns the flag on. |

Each step also meets its rows in §17 (security and privacy), with the tests
named there. Each step updates this file and, when it adds something people should find,
`pages/explore/features.ts`.

---

## 17. Security and privacy

Jobs handles the most sensitive data on Nexora (resumes, marks, phone
numbers, mail) and fetches content from thousands of outside sites. Every
item below is a requirement of the step that builds it, with a test where a
test is possible. A step is not done until its rows here pass. Before Jobs is
switched on for everyone, an outside-style review is run on it (§17.11).

### 17.1 Threat model (what we defend against)

| Who | Wants to | Main defences |
|---|---|---|
| A stranger on the internet | Read someone's resume, marks or tracker | Ownership check on every row, random ids, no public listing of files (§17.4) |
| A malicious job page, PDF or feed | Run script in students' browsers, attack our server through the fetcher, steer the AI | Sanitising, CSP, SSRF guard, sandboxed parsing, AI output checks (§17.2, §17.3, §17.7) |
| A malicious resume upload | Crash or take over the parser, plant script | Type and size checks, parsing in workers with limits, no rendering of the file as HTML (§17.10) |
| A forged email | Move a student's application to Selected or Rejected | Per-student secret address, DKIM/SPF/DMARC checks, suggestions with Undo (§17.6) |
| A scammer | Get a fake job in front of students | Only registered companies and official sources, trust score, staff hold (§5.7, §5.8) |
| A curious staff member | Browse students' resumes | Role-based access, no resume access for staff, audit log (§17.8) |
| A data breach | Steal personal data in bulk | Encryption of sensitive fields, minimal data, short retention (§17.5) |

### 17.2 Fetching outside sites (the crawler)

- **SSRF guard.** Every outbound request goes through one function,
  `src/jobs/net.js`:
  - only `https:` (and `http:` only to upgrade), ports 443 and 80;
  - the host is resolved once and **the resolved address is checked and
    pinned** for the connection (a custom `lookup` on the agent), so DNS
    rebinding can't swap in an internal address after the check;
  - private, loopback, link-local, carrier-grade NAT, multicast and cloud
    metadata ranges are refused (IPv4 and IPv6, including IPv4-mapped IPv6
    and odd encodings like `0x7f.1`, `2130706433`);
  - redirects are followed by hand, at most 5, and each hop is checked again;
  - timeouts (connect 5 s, total 20 s), a size cap (5 MB for pages, 20 MB
    for notice PDFs), and decompression capped (no gzip bombs).
  Tests: `tests/jobs-net.test.js` tries each bad address form and a rebinding
  resolver.
- **Only registered hosts** are fetched on a schedule: each company's ATS
  host and careers domain, each body's notices page. A student pasting a
  link (tracker "add from link") only triggers a fetch when the host is a
  known ATS or a registered company; any other link is stored as text.
- The fetcher runs with **no access to secrets** it doesn't need, and never
  sends cookies or our own credentials to outside hosts.
- **Parsing outside data**: JSON with a size cap; XML (Personio) with entity
  expansion and external entities **off** (no XXE, no billion-laughs); HTML
  through a parser, never regular expressions on raw HTML for security.

### 17.3 Untrusted content on our pages

- **Job descriptions and notices** are cleaned on the server with an
  allowlist sanitiser (tags: headings, p, lists, b, i, a, table parts, br;
  attributes: `href` only, `https:`/`mailto:` only), cleaned **again** in
  the browser with DOMPurify before insertion, and never inserted with
  `dangerouslySetInnerHTML` without that. Links get `rel="noopener
  noreferrer nofollow ugc"` and open in a new tab.
- **Apply links** are shown with their domain and must match the company's
  registered domain or a known ATS host; any other is held (§5.7). Our own
  redirects never take a free URL parameter (no open redirect).
- **Logos**: SVGs are sanitised (no script, no `foreignObject`, no event
  attributes, no outside references) or converted to PNG; all logos are
  served from our domain with their real `Content-Type`, `X-Content-Type-Options:
  nosniff` and a `default-src 'none'; sandbox` CSP (as `src/server.js` already
  does for raw files).
- **The site's CSP** (helmet in `src/server.js`) stays strict: no inline
  scripts added for Jobs, `img-src` adds only the logo fallback host,
  `frame-src` adds nothing.
- **JSON-LD** we publish is built with `JSON.stringify` and `<` escaped, so
  a job title can't close the script tag.

### 17.4 Accounts and access

- Every Jobs API checks that the signed-in member owns the row
  (`user_id = me`) in the SQL itself, not after loading. Tests try another
  member's tracker, resume, profile, search and mail link ids and expect 404.
- Ids for resumes and files are random (not counting numbers), and files are
  served only through an authenticated route with
  `Content-Disposition: attachment`, never from a public folder.
- Writes need the site's existing CSRF and same-site cookie rules, and use
  `Idempotency-Key`.
- **Rate limits** (per member and per IP, `src/rate-paths.js`): uploads
  10/hour, parses 20/day, reports 20/day, feed 120/min, admin actions
  logged and limited.
- Guests can read the public feed only; nothing personal is ever in a
  public answer. The applied count is shown only at ≥ 5.

### 17.5 Personal data

- **Collect the minimum.** The parsed profile keeps what matching needs.
  No date of birth unless a PSU rule needs age (then year only, and only if
  the student adds it), no caste category unless the student chooses to
  add it for relaxation checks (stored encrypted, never shown to anyone),
  no photo, no Aadhaar or other ID numbers (the parser drops them if found).
- **Encryption.** Phone, email from resumes, category and the per-student
  mail address are sealed with `src/vault.js` (AES-256-GCM). Resume files
  are encrypted before they are written to the files store (per-file key,
  sealed by the vault).
- **Retention.** A deleted resume is deleted with its file and parsed data
  at once; backups age it out within 30 days. Forwarded mails are deleted
  within 24 hours of reading; only the result (kind, company, confidence)
  is kept. Fetch logs keep no personal data.
- **Consent and control (DPDP).** A plain notice before upload and before
  mail setup; separate yes/no for AI help on the resume; one place
  (Settings → Privacy → Jobs) to see, download (JSON + the files) and delete
  everything Jobs holds; withdrawal stops processing at once. Account
  deletion (`src/account-delete.js`) removes all Jobs data.
- **Breaches**: the incident steps (who to tell, the Data Protection Board
  and affected students without delay) are written in
  `docs/ops/` with the Jobs data listed.

### 17.6 Mail (phase 2)

- Each student's forwarding address has a **long random part** (128 bits),
  can be rotated in one tap, and is never shown to anyone else.
- A mail is accepted only if: it arrives at a live address, its **DKIM**
  signature passes for the sender's domain (or SPF and DMARC pass), and
  Gmail's or Outlook's forwarding headers show it came through the
  student's own mailbox. Others are dropped.
- Mails are parsed in a worker with size limits; attachments are never
  opened or stored; links in mails are never followed.
- A mail can only **suggest** a stage (with Undo); the "apply
  automatically" option still shows every move and keeps Undo for 7 days.
  A mail can never add a new company to the tracker.

### 17.7 AI safety

- Job texts, notices, resumes and mails are **untrusted input** to the
  model (indirect prompt injection is OWASP's top LLM risk). So the model
  only extracts: fixed JSON schema, no tools, no browsing, no actions.
- Every value it returns must be **found word for word** in the input
  (§5.8); anything else is dropped. Its output never decides trust,
  publishing or a tracker move by itself.
- Personal details are removed before any text reaches a model that is not
  ours (§8.3); the redaction has its own tests (names, Indian phone
  formats, emails, addresses, profile links).
- Per-member daily AI budgets reuse Admin → AI models' `budget`.

### 17.8 Staff and admin

- A new `jobs` staff role for the review queue and sources; only the owner
  can grant it. Staff see openings and companies, **not** students' resumes
  or trackers. A student's resume is visible to staff only when the student
  reports a parsing problem and shares it in that report.
- Every staff action (publish, reject, merge, source switch) is written to
  `audit_log` with who, what and when.
- Admin pages need a recent sign-in (re-check after 12 hours) and, for the
  owner, the existing passkey sign-in.

### 17.9 Secrets

- The Telegram bot token, board API keys, the logo client id and the mail
  worker's shared secret are sealed in `site_settings` through the vault,
  set in Admin, shown only as the last four characters, and never logged.
- The mail worker → server call is signed (HMAC over body and timestamp,
  5-minute window, each message id accepted once).

### 17.10 Dependencies and parsers

- PDF parsing uses pdf.js versions with the CVE-2024-4367 fix (≥ 4.2.67;
  the client has 4.10.38, `unpdf` bundles 6.x) and `isEvalSupported: false`
  anyway. In the browser it runs in a Web Worker; on the server in a
  worker thread with a time limit (10 s) and memory cap.
- DOCX is read as a zip with limits (total uncompressed size, file count,
  no path traversal) and its XML with entities off.
- New packages are pinned, licence-checked, and watched by Dependabot
  (already on) and `npm audit` in CI.

### 17.11 Testing it

- Unit tests for each guard above (`tests/jobs-security.test.js`):
  SSRF forms, sanitiser bypass strings (the OWASP XSS filter evasion list),
  SVG with script, XXE and billion-laughs XML, zip bombs, oversized PDFs,
  forged mails without DKIM, another member's ids, rate limits.
- A fuzz run of the resume parser and JD cleaner over malformed files.
- Before launch: `/security-review` on every Jobs pull request, and a full
  review against the OWASP ASVS level 2 checklist for the Jobs routes, with
  findings fixed before the switch is turned on.

No system is guaranteed to have zero vulnerabilities; this plan is built so
that each kind of attack has at least two defences, every guard is tested,
and anything found later can be fixed in one place.

---

## 18. Open questions for the owner

1. **Gmail sign-in vs forwarding** (§11). Recommended: the free forwarding
   filter. Gmail sign-in needs a paid yearly security assessment.
2. **Logos** (§7.3): the plan above (company's own icon, Simple Icons,
   Brandfetch hotlink) instead of storing logos from a logo service, whose
   terms don't allow it. OK?
3. **AI on resumes** (§8.3): our own model server first; an outside free
   provider only with the student's yes and on redacted text. OK?
4. **Adzuna**: ask them for permission to show their India listings (they
   require an agreement for commercial use)?
5. **Telegram channel name** and who owns it.
6. **Interview experiences** were in the first phase-2 list but not among
   the five picks; left out for now. Bring them back?
7. **Who reviews flagged listings** (the staff review queue): the owner, or
   staff with a new `jobs` role?

---

## 19. Progress and next steps (updated 2026-12-20)

Phase 1 (the feed) is being built on the branch of pull request 660. Not merged.

### Done (server)

- **Freshers, and an honest 0–1 years (2026-12-22, owner's ask)**: a third
  choice under the search, **Freshers** (`early=fresher`, `isFresher` in
  `src/jobs/feed.js`), holds only what someone with no experience can apply
  to: the employer's range starts at 0 and ends by 3, or no years are stated
  and it is an internship, an apprenticeship or an entry-level role. Anything
  asking for a year or more is out, internships too. The 0–1 band used to take
  in "1+", "0–3" and "1–3 years"; it now ends by 1, and those sit in "1–3
  years" (`inBand`).
  The Telegram channel's own experience filter is unchanged.
- **Suggestions, jobs in ⌘K and the weekly summary (2026-12-22, second pass)**:
  `GET /api/jobs/suggest?q=` (`src/jobs/suggest.js`, open to visitors) offers
  roles, skills, companies and cities while typing on `/jobs`
  (`client/src/pages/jobs/JobSearch.tsx`); with `openings=5` it also gives the
  closest openings, used by ⌘K. The lists are made from the feed's index in
  slices and kept ten minutes, so a keystroke never scans the openings; the
  ⌘K part reads from the newest row and stops at 200 matches (2 ms on 40,000
  rows locally). Recent searches stay on the device. **Weekly summary**
  (`weeklySummary` in `src/jobs/member.js`): on Monday from 9 AM in India, how
  many openings first seen in the last seven days ask mostly for skills the
  member knows (at least half of those named). Off until the member turns it
  on in Skills you know; a quiet week sends nothing. Tests:
  `tests/jobs-suggest.test.js`, `tests/jobs-member.test.js`.
- **Telegram channel (2026-12-21, owner's ask; `src/jobs/telegram.js`,
  Admin → Jobs → Telegram)**: new openings are posted to the owner's own
  channel by the owner's own bot through Telegram's free Bot API, every 10
  minutes on the housekeeping tick. Staff connect it once (the token is
  sealed with `src/vault.js` in core `site_settings` key `jobs_telegram`;
  only its last four characters come back; a new token or channel is checked
  with `getMe`, `getChat` and `getChatMember` before it is saved). Only what
  the site shows is posted (open, past review, not past its last date, not
  waiting on Check, company not hidden), filtered by India, job family and
  level; never an old backlog (switching on or a new channel starts from the
  newest id, `tg_floor` in `jobs_settings`; nothing older than 3 days); never
  twice (`jobs_telegram_sent`, jobs store; one post per company and title);
  at most `perRun` a tick and `perDay` a day (India's day), the rest in one
  round-up every few hours. Each post is the employer's facts (title,
  company, places, experience, pay as quoted, last date) and a link to the
  opening's page on NexoraGuru (§5.8). A bot Telegram refuses (401/403)
  switches posting off and says why. Tests: `tests/jobs-telegram.test.js`
  (Telegram faked).
- **Adzuna and Jooble for Indian fresher jobs (2026-12-21, owner's ask: "500+
  fresher jobs, free sources in India")**: staff paste each board's free key in
  Admin → Jobs → Overview → Sources (`src/jobs/boardkeys.js`, sealed in core
  `site_settings`, last four shown; `ADZUNA_APP_ID`/`ADZUNA_APP_KEY`/`JOOBLE_KEY`
  still work); saving switches the board on. Adzuna searches India for
  early-career words (fresher, intern, trainee, graduate, apprentice…) in IT
  and engineering, then all IT jobs, at most 24 calls a run (every 3 h);
  Jooble runs 12 fresher searches a run (its free plan: 100 a day per country
  key). Terms read 2026-12-21: Adzuna allows showing its listings on a public
  site with no login or charge, with "Adzuna" (at least 116 × 23 px, linked to
  adzuna.in) on each listing; only its short description is used, predicted
  salaries never shown. Each such row carries "Jobs by Adzuna/Jooble"; their
  listings never post to Telegram automatically (the credit size can't be
  promised there). Unknown companies still wait in Board companies; "Confirm
  all from …" confirms a board's list at once, leaving names that read like
  recruitment agencies for a person. Tests: `tests/jobs-boardkeys.test.js`,
  `tests/jobs-readers.test.js`.
- **Fresher filters, Workday, logos and assistant backups (2026-12-21, owner's
  asks)**: Early career now needs at most 1 year to start and a range ending
  by 3, and never a senior, lead or manager title; "L2/L3" in a networking
  title is no longer read as a beginner level (Cisco's 8–12 year roles showed
  as entry), and a beginner word never beats 3+ stated years (facts v3). On
  every live India opening, 0 experienced roles remain under Early career.
  Workday asks for India only with Workday's own country filter (a search
  stops at 2,000 jobs). Logos: the usual icon addresses when a home page
  refuses readers, a 48–95 px icon as a last resort, and a re-check at once
  (logo rules v2). The assistant tries backup services (Groq, Gemini,
  Cerebras; the owner's own free account at each) when a free limit runs out,
  and sends fewer tokens. **What blocks more fresher jobs**: the big Indian
  fresher hirers refuse automated readers from cloud servers or forbid it:
  Infosys and Cognizant (403), TCS (no answer), Capgemini's feed (403),
  Accenture (`robots.txt` disallows its job search), Microsoft and Qualcomm
  on Eightfold (robots allow the API, but it answers "try again later" to
  the build container; untested from the live server), and NVIDIA,
  Mastercard and Red Hat on Workday (a Cloudflare bot check, never to be
  bypassed). Their jobs can be added through Import links or by hand.
- **Freshers first, the Company filter and less lag (2026-12-21, owner's
  ask)**: the feed has an **Early career · N** switch under the search
  (`early=1`: internships, apprenticeships, entry roles and 0–1 years;
  `isEarly` in `src/jobs/feed.js`, its count is the facet `early` and always
  equals the results, `tests/jobs-routes.test.js`), "Early career first" stays
  the default order, and Quick picks gained Apprenticeships. Company is its
  own filter pill (and open in the side rail). Lag: the live feed index was
  rebuilt in one go after every company run and blocked the server for 1–2 s
  on the VM; it now reads in slices of 800 rows and yields between them
  (longest block 392 ms → about 80 ms locally), rebuilds at most every 90 s
  (staff edits still show at once), and the fetcher yields while shaping
  postings. The client starts the feed request with the page's code and asks
  `/api/settings` once for all four settings readers (`lib/settingsOnce.ts`).
  Glean and HackerRank (Indian fresher hiring, boards confirmed by
  `probe-ats.mjs`) joined `companies.json`. Many Indian fresher employers use
  Keka, Darwinbox, Zoho Recruit or their own sites; those can't be read yet
  and are added by hand or through Import links.
- **Import links, fetch from the assistant, and the accuracy pass
  (2026-12-21, owner's asks)**: Admin → Jobs → **Import links** takes a CSV,
  Excel (.xlsx), PDF, Word (.docx) or text file, or pasted links; the links
  are read out in the browser (`importFiles.ts`: a small zip reader on the
  browser's DecompressionStream for xlsx/docx, pdf.js for PDF text and link
  annotations). `src/jobs/importer.js` works out each link: a job system's
  board or job (Greenhouse, Lever, Ashby, SmartRecruiters, Workable,
  Recruitee, Workday; the board is checked to exist first and its company
  name read from it), a job page with schema.org JobPosting (robots.txt
  respected; the page joins its company as a careers-site source), or a
  careers page linking to a job system. New companies join the fetcher and
  are read at once; they are also kept in core (`jobs_imported`) and come
  back if the jobs file is rebuilt. A website (for the logo) only from
  evidence (the company's own job links, or the page's hiringOrganization);
  otherwise the result says to upload the logo. A network failure is never
  reported as "no board". The assistant gains `fetch_jobs`, `find_company`
  (its official board by name, with whether the board confirms the company)
  and `import_links` (confirmed like every write). LinkedIn, Naukri and
  Indeed are never read (their terms). **Accuracy**, on 10,611 live
  openings: company history ("for over 30 years") was read as experience
  (49 openings), a year ("2027") as 20 years, "New Grad" titles and "Member
  of Technical Staff" as lead, and pay ranges without a unit as yearly (113
  US internships); `normalize.js` now needs experience words near a bare
  "N+ years", skips company-history phrases, caps a requirement at 20 years,
  reads the unit after a range, keeps only the employer's words when no unit
  is stated, and `reconcile()` lets a new-grad title win over "3+ years" and
  keeps a board's bare "230 – 350" as words. Stored openings are read again
  in batches (`repair.js` `rereadFacts`, `FACTS_VERSION`). After: 0 openings
  with impossible experience, pay or reversed ranges; 13 of 10,611 (0.1%)
  with an honestly ambiguous title. `tests/jobs-accuracy.test.js`,
  `tests/jobs-import.test.js`. The assistant's own accuracy: 24 fixed
  instructions (`EVAL_CASES` in `tgagent.js`), run with **Check accuracy**
  in its Settings or `node scripts/jobs/tgagent-eval.mjs` on the server; the
  bar is 90%.
- **Telegram assistant (2026-12-21, owner's ask)**: the core of Admin →
  Jobs → Telegram is a chat (`src/jobs/tgagent.js`,
  `JobsTgAssistant.tsx`); the manual tools sit behind one "Manual tools"
  button. Staff say what they want; an AI model with its own key (sealed,
  separate from Admin → AI models; Groq by default, Gemini, Cerebras or any
  OpenAI-compatible server) answers with nine tools only: search jobs, one
  job, the channel's state, send jobs (now or scheduled), a round-up, a
  message (optionally pinned), cancel, delete, and the automatic posting's
  switch and filters. With "Ask before posting" on (default) every change
  waits as a card with Confirm and Cancel. The conversation is kept on the
  server (`jobs_tg_chat`, jobs store), so the same chat opens from a round
  button on every Jobs page for staff (`pages/jobs/StaffAssistant.tsx`,
  loaded only for them), with "Post this job now" on a job's page. The
  provider's remaining requests and tokens (its rate-limit headers) show in
  the assistant's Settings. Tests: `tests/jobs-tgagent.test.js` (model and
  Telegram faked).
- **Jobs audit and Telegram v3 (2026-12-21, owner's asks)**: on 10,611 live
  descriptions the cleaner (`src/jobs/text.js`) now reads an escaped block
  inside real HTML (Thoughtworks' AI note showed as code), text and links
  escaped twice (`&amp;amp;`, `&amp;#39;`), and drops empty headings, bullets,
  paragraphs and lists (none left; no employer word lost);
  stored descriptions are read again a batch per housekeeping run when
  `CLEAN_VERSION` rises (`src/jobs/repair.js` `recleanAll`). Every filter
  count was checked against its results on the live data (1,696
  combinations, 0 wrong); a search with no order chosen is one list (no
  repeated level headings). **Jobs open to everyone**: the openings, each
  opening and the companies need no account, even in private mode
  (`client/src/pages/jobs/guest.ts`, `JobsGuestFrame.tsx`, `isJobsRead` in
  `src/authz/access.js`, `tests/jobs-guest.test.js`); saving and reporting
  ask for an account only when used. **Telegram**: Apply opens the
  company's own application page, Full details our page; a CTC or stipend
  the company does not state reads "Not disclosed" (never guessed); the
  owner's filters for automatic posts (experience bands, pay stated, minimum
  CTC, work mode, cities, words to include or leave out); every automatic
  run is logged (`jobs_telegram_runs`) and Admin → Telegram → Automatic shows
  the activity and the next jobs to post; "Fetch all jobs now" sits beside
  it; a job's own page has **Post to Telegram** for staff (preview, now or
  scheduled; `TelegramPost.tsx`).
- **Telegram v2 (2026-12-21, owner's ask)**: every post is a **picture
  card** (`src/jobs/tgcard.js`, 1200×630 drawn with satori and resvg like the
  site's Open Graph card: the company's logo on a white tile, the role, up to
  four facts — experience, CTC in LPA or a monthly stipend, location, apply
  by — skill tags and the brand line) with the details as its caption (bold
  labels, skills, link, hashtags such as #Fresher #Bengaluru #Software
  #Company) and three buttons (Apply on NexoraGuru, Share, More jobs); the
  plain-text style stays as a choice. **Send by hand**: Admin → Jobs →
  Telegram → Send jobs lists every job the site shows with the feed's own
  search and filters (India or everywhere, level, not posted yet, order),
  marks posted and waiting ones, previews any post exactly as the channel
  will show it, and sends the chosen ones now or from a time, spread one
  every 5 minutes to 2 hours (`jobs_telegram_queue`, jobs store, sent about
  20 a minute by a 10-second timer; already posted ones only with "Send
  again"). **Post new jobs now** works while automatic posting is off and
  says plainly when nothing new arrived since it was switched on. Posts of
  jobs that close are **edited to say Closed** and lose their Apply button
  (from the stored title and company, so it works after the opening is
  deleted); any post can be **deleted from the channel**. Tests:
  `tests/jobs-telegram.test.js`.
- **Fetching v2 (2026-12-21, research `docs/jobs/research/fetching.md`)**:
  job data lives in a **local file on the server** (store `jobs`,
  `JOBS_DB_FILE`, default `data/jobs.db`; `src/db-stores.js` `localStores`),
  never Turso, so it costs no writes or sync; what people make (trackers with
  each opening's lasting key and a snapshot, reports, hand-added postings,
  corrections, staff logos, staff Hide, Check decisions) stays in core. The
  first start copies existing rows across with the same ids
  (`src/jobs/local-migrate.js`). **Technical roles only** (owner's decision):
  every opening gets a job family (`src/jobs/families.js`, 23 families, 4
  technical: software, data and AI, IT and security, hardware), checked on
  6,763 real titles; a title that surely names another family costs no
  detail request. The fetcher is a **queue that never stops**
  (`src/jobs/run.js`): due companies fill free slots every 20 s, staff's
  asks first, per-system limits (Greenhouse, Lever, Ashby, SmartRecruiters 2
  at once; Workday, amazon.jobs 1), about hourly per company, every 30 min
  after changes, every 2 h when quiet, one quick retry after a blip, then
  doubling back-off. Unchanged postings are marked seen a few hundred per
  statement; details are read only for new postings and ones whose own
  `updated_at` changed (`jobs_opening_sources.src_updated`); Greenhouse
  boards over 300 jobs are read incrementally. Measured on the 356 companies
  (production mode): first full read 8.9 min, a second 2.7 min, peak memory
  482 MB in a separate process; 11,065 technical openings; feed index 38 MB,
  searches 14–59 ms (one-pass facet counts and an answer cache in
  `feed.js`). **Admin → Jobs → Fetching**: live progress with time left,
  Fetch everything, fetch one job system, Pause/Resume, how often and how
  many at once. **Upkeep** (`src/jobs/upkeep.js`, every 10 min): past the last
  date never shown and closed; closed for 60 days or not technical deleted;
  signs of a scam or a broken posting flagged for **Admin → Jobs → Check**
  (Keep or Remove; a removal survives later reads). The pay reader no longer
  reads "yrs 1–7" as rupees (46 live openings had that). Tests:
  `jobs-families`, `jobs-queue`, `jobs-upkeep` (+ updated pipeline,
  routes, families).

- **Openings added by hand** (`src/jobs/manual.js`, Admin → Jobs → Add
  opening, staff only, 2026-12-20): for a role on a company's own site that no
  feed carries. Staff search the registry for the company (only registry
  companies, never hidden ones), then fill in the title, the opening's page
  and Apply link (both on the company's own domain or its job system, https),
  the places, the job type and work mode from lists, the description pasted
  word for word, optional pay (refused unless the description contains those
  exact words), the page's own Apply by date, and a **check-by date** at most
  30 days ahead. Preview runs the same reader as the feeds (`pipeline.shape`:
  CSE check, places, pay, experience, skills, trust "From <company>'s careers
  site"), so a doubtful CSE verdict waits in Review. The posting date is
  never asked or guessed. An opening leaves the feed at its Apply by or
  check-by date unless someone confirms it is still on the page ("Still on
  the page" moves the date); Close removes it. Who added, checked and closed
  each one is stored (`jobs_manual`). Tests: `tests/jobs-manual.test.js`,
  and the staff-only check in `tests/jobs-routes.test.js`.
- **Readers** (`src/jobs/sources/`): Greenhouse, Lever, Ashby, SmartRecruiters,
  Workable, Recruitee, Personio, Workday (list + detail), amazon.jobs, and the
  boards Remote OK, Jobicy, Himalayas (Arbeitnow and Adzuna off until their
  terms are agreed).
- **Safe network layer** (`src/jobs/net.js`): SSRF guard (blocked addresses,
  pinned DNS, checked redirects), size and time caps, ETag requests.
- **Cleaning and reading** (`text.js`, `normalize.js`, `skills.js` with
  `content/jobs/skills.json`, `cse.js`): sanitised JD split into standard
  sections with no word lost; places, work mode, type, level, experience, pay
  (only stated pay, rupees per year for the CTC filter); CSE filter with a
  review queue for unsure titles.
- **Trust, duplicates, storing** (`trust.js`, `dedupe.js`, `pipeline.js`):
  trust score with reasons, joining by external id → requisition id → title +
  place + MinHash ≥ 0.85, versions on change, closing only after two
  successful fetches miss an opening.
- **Fetcher** (`run.js`): source registry, company sync from
  `content/jobs/companies.json`, hourly spread, backoff, board listings from
  unknown companies wait in `jobs_pending_companies`. Started from
  `src/server.js` outside tests (`DISABLE_JOBS=1` turns it off).
- **Tables** (`schema.js`), with `jobs_fetch_cache` in the cache store and
  `jobs_runs` in the logs store (`src/db-stores.js`, `docs/ops/DATA_SPLIT.md`);
  `jobs_tracker` for the tracker.
- **Company list**: `scripts/jobs/probe-ats.mjs` checked 583 candidates live;
  `scripts/jobs/build-companies.mjs` + `content/jobs/companies-overrides.json`
  (hand drops, adds, merges) → 157 companies, 164 feeds (356 companies, 366 feeds after the 2026-12-21 check below). A test fill gave
  about 5,000+ CSE openings (Amazon alone 551 in India).
- **API** (`src/routes/jobs.js`, registered in `src/server.js`): feed with every
  filter and disjunctive counts (`src/jobs/feed.js`, in-memory index), opening,
  companies, company page with timeline, stats, logo proxy (`src/jobs/logo.js`),
  tracker, reports, Admin endpoints; permission `jobs.manage`.
- **Shell**: Jobs is a ninth area (`nav.ts`, `g j`, group You), teal area colour
  (`areas.ts`, `ink-premium.css`, contrast-tested), briefcase line icon;
  `tests/shell-nav.test.js` and `tests/ink-premium.test.js` updated and passing.
- **Client**: `client/src/pages/jobs/jobsData.ts` (types, filters ⇄ address,
  helpers). The pages themselves are not written yet.

### Done (pages, admin, notices, tests; 2026-12-20, second pass)

- **Pages** (`client/src/pages/jobs/`, research `docs/redesign/polish/research/jobs.md`):
  `/jobs` is one centred column with a search, filter pills with counts
  (`FilterBar.tsx`; the phone uses a bottom sheet, `FilterRail.tsx`) and rows
  showing highlights (pay when stated, experience, type, work mode, last date).
  The description and Apply are only on the opening's own page `/jobs/<id>-<slug>`:
  a hero, a highlights strip, the trust line with sources, the description in
  reading order ("As posted" switch), and a sticky panel with Apply, Save,
  Share, Report and every fact with its quote. The page also carries JobPosting
  JSON-LD. `/jobs/companies`, the company page with its hiring timeline, the
  tracker (list or board) and `/jobs?kind=psu,govt` (tab "PSU and government";
  `/jobs/psu` redirects) are built too. Routes are in `App.tsx` and `routes.ts`.
- **Logos** (`src/jobs/logo.js`), best first: a full-colour logo kept in the
  repository (`content/jobs/logos/`, 373 files: svgl, MIT, and SVG Logos,
  CC0, matched by the company's own domain, checked by hand; product marks
  such as Elasticsearch's are skipped in `build-logos.mjs`); the company's own
  sharp icon (SVG or 96 px or more); the logo Wikidata records for it (a free
  file on Wikimedia Commons, used only when Wikidata's official website is the
  company's own domain; `src/jobs/logo-wikidata.js`); its brand mark from
  Simple Icons (CC0; `content/jobs/brand-icons.json`, exact matches only,
  checked by hand in `brand-icons-overrides.json`). All built by
  `scripts/jobs/build-logos.mjs` (523 of the 1,247 known companies covered
  before any fetch). **Fetched ahead of time** (2026-12-20): each hourly run
  fetches about 40 companies' logos, never-checked companies with open
  openings first, then copies older than 30 days, and ones with none again
  after three days (`prefetch()`). Each logo is kept on disk for serving and
  in the database (`jobs_logos`, files store), so a new server or a lost disk
  gets every logo back without asking any site. Admin → Jobs → Overview shows
  the count by source and has **Fetch missing now**. With no logo the API
  answers 204 and the page shows a letter tile. Tests:
  `tests/jobs-logo-store.test.js`, `tests/jobs-logo-wikidata.test.js`. In
  the build container company sites and Wikidata are blocked, so only the
  repository logos and brand marks were checked live there (77 of the 157
  registry companies); the rest fill in on the real server.
- **Logos staff choose** (Admin → Jobs → Companies, owner's ask, 2026-12-20):
  each company row shows its logo with Upload (Replace, Remove), and a
  "Without a logo" filter lists the companies still showing initials. Add
  opening has an optional logo field for the chosen company, saved with the
  opening. The image is checked on the server (PNG, JPEG, WebP, GIF or an SVG
  with no scripts or outside links; 300 KB at most; at least 96 px wide),
  saved in `jobs_logos` under that company with source `staff`, shown instead
  of every automatic source and never fetched over. Remove goes back to the
  automatic sources. Audited (`jobs.company.logo`).
- **Staff corrections of an opening** (`src/jobs/edit.js`, Admin → Jobs →
  Edit opening, owner's ask, 2026-12-20): any opening, from a feed or added by
  hand. Edit is offered in Review, Reports, Added by hand, the list of
  corrections and on the opening's own page (staff only). Staff correct the
  title, description, places, job type, work mode, pay quote, Apply by date
  or Apply link, with a short note saying why. This is the one exception to
  §5.8's "the employer's words are never changed", and it stays honest: the
  edit is read again by the feed's reader (`pipeline.shape`), students see
  "Details corrected by Nexora staff on <date>; the company's own version is
  kept" among the trust reasons, the company's version is kept whole
  (`jobs_staff_edits.original`) and in the version history, and **Restore**
  puts it back. The opening keeps the company's content hash, so the next
  fetch of an unchanged posting keeps the correction; when the company changes
  the posting, their new version shows and the correction is marked "look
  again" (`markStale` from `pipeline.updateOpening`). Audited
  (`jobs.opening.edit`, `jobs.opening.restore`). Tests:
  `tests/jobs-edit.test.js`.
- **The description, premium pass** (owner, 2026-12-20): a sticky jump bar of
  the parts with the part on screen marked, a quiet icon tile per part, the
  overview as a lead paragraph, check marks on duty and requirement lists,
  the hiring process as a numbered timeline, facts tables as one solid card
  (stacked on phones) and "As posted" as one calm card.
- **356 companies** (2026-12-21): with the job systems' hosts allowed in the
  build container, every unchecked name in `candidates.txt` (now 1,274, 46
  added) was checked against Greenhouse, Lever, Ashby, SmartRecruiters and
  Workable. 222 boards confirmed themselves; each doubtful one (a short or
  shared name, a single test posting, postings that never name the
  company's domain) was opened and checked by hand, and 29 were refused with
  the reason in `companies-overrides.json` `drop`. The registry went from 157
  to 356 companies (366 feeds). A real run through the pipeline (CloudSEK,
  Hevo Data, Zenoti, 100ms, Truecaller, Sophos, Swiggy) stored real openings
  with places, type, experience and trust; Swiggy's board had no CSE role that
  day, and the reader correctly kept none.
- **Companies, company page and tracker, premium pass** (2026-12-21): the
  companies page has three numbers (hiring now, openings in India, new this
  week), pills by kind of company with counts, full names on two lines, and
  on each card a thin bar of how much of its hiring is in India and "N new
  this week" (`week` in `GET /api/jobs/companies`). The company page has a
  quiet Careers site card and its open roles in one card with a count. The
  tracker has a pipeline strip (Saved → Applied → Online test → Interviewing
  → Offer, counts, a tap filters).
- **Tracker board drag and drop** (2026-12-20): cards move between stage
  columns by dragging (the browser's own drag events; no library, since a new
  package would change the lockfile); the stage menu on each card stays the
  keyboard and touch way. The feed groups Newest by day (Today, This week,
  Earlier) when there is more than one group.
- **Reader fixes**: typed bullets become lists, capitalised lines become
  headings (no word lost); IT and computer apprenticeships are kept; a job
  listed twice in one feed is joined; the company page counts India correctly.
- **Admin → Jobs** (`components/admin/console/ink/JobsInk.tsx`): sources,
  company health with Run now and Hide, review, PSU notices, board companies
  and reports.
- **PSU and government notices** (`src/jobs/notices.js`,
  `content/jobs/notice-bodies.json`, 20 bodies): pages are read hourly. Only CSE
  recruitment links on the body's own domain are kept, facts are read from the
  PDF, and a notice is published only by staff.
- **Discovery** (`src/jobs/discover.js`): on the live server, a few candidates'
  feeds are checked every 10 minutes from `content/jobs/candidates.txt` (1,228
  names, no repeated name or domain: a company's variant names are kept as
  extra board names on its one line). A company joins only when its board
  confirms it.
- **Explore** has a Jobs group. **Tests** are offline:
  `tests/jobs-pipeline.test.js`, `jobs-readers`, `jobs-routes`, `jobs-notices`
  and `jobs-discover`, with samples in `tests/fixtures/jobs/`. Local data comes
  from `scripts/jobs/dev-seed.cjs`, which loads made-up `.example` companies
  through the real pipeline.

### Owner's list, filters, speed and descriptions (2026-12-21)

- **Big recruiters**: the owner's list of 158 open India CS roles (23
  companies) gave each company's real job system. New readers in
  `src/jobs/sources/careers.js`: **Phenom** careers sites (Cisco: 206 India
  openings with full descriptions), **Google Careers** (the first page of each
  India search, as Google's robots.txt allows; 49 openings), and **named
  posting pages** read for their schema.org JobPosting data (Accenture,
  Microsoft, Vanguard, and a backup for each Workday company in the list, so
  the listed roles show even if a full search refuses us). Added to the
  registry: Qualys, HP, NCR Voyix, Nationwide, Red Hat (Workday, live after the
  first read on the server: Workday answers 429 to the build container),
  Cisco, Google, Microsoft, Accenture, Vanguard, Enterpret, Wayground, Merkle
  Science; Walmart's Workday host is now wd504; Amazon's domain is amazon.com
  for its logo. Every row of the list has a source; a real run stored all of
  Accenture, Amazon, CloudSEK, Enterpret, Microsoft and Merkle Science's rows
  (Hevo's intern had closed).
- **Descriptions**: HTML escaped once, twice or inside real HTML is unwrapped
  (`text.js` `decodeIfEscaped`), and descriptions already stored with raw tags
  are repaired when the fetcher starts (`src/jobs/repair.js`).
- **Filters made exact**: experience bands sort each opening by the least
  experience it asks for (one band each; choosing a band shows only openings
  that state experience); in India only Indian cities are listed; "pay stated"
  counts any currency; every company kind has a label. A test checks that
  every count equals what choosing it gives (377 values on real data, none
  wrong).
- **Speed**: answers cached on the server while the index is unchanged (a new
  filter in about 3 ms); the page preloads a filter while the pointer rests on
  it (a click updates in about 0.1 s) and shows "Updating…" meanwhile.
- **Order**: "Early career first" is the default (internships, fresher roles,
  junior, experience not stated, experienced), with stage headings; Newest
  keeps day headings.
- **Role filter**: applied sciences, data science, QAE, testing, system
  administration, data centre and app development roles are kept; two
  different postings from one feed are never merged unless they share a
  requisition id.
- **Logos**: 178 of the 368 registry companies have a logo kept in the
  repository; the server fetches the rest (company sites, Wikidata) every
  five minutes, 40 at a time. Wikidata refuses the build container (429), so
  `scripts/jobs/fill-logos.cjs` should be run from the server or another
  network to keep more of them in the repository.

### The member's side and the premium pass (2026-12-22)

- **Saved searches and following** (`src/jobs/member.js`, tables
  `jobs_searches` and `jobs_skills` in core): any set of filters under a name,
  at most 25, stored as a clean ordered address so one search is saved once.
  Following a company is a saved search for that company. With alerts on, new
  openings that match reach the Inbox (type `job_alert`, its own row in
  Settings → Notifications) and the member's devices by push: at most one per
  search in 12 hours, never the same opening twice.
- **Skills the member knows**, chosen from the reader's own list, never
  guessed: "2 of your skills" on rows, "You know 2 of 3" on an opening, and the
  Best match order (`sort=match&have=…`). "Learn on Nexora" links only to
  published lessons (`content/jobs/skill-learn.json`, checked by a test).
- **Tracker**: notes, a next step with its day, the history, and a CSV file.
  A saved opening closing within two days and a next step whose day has come
  are each reminded once. After Apply, "Did you apply?" is asked once.
- **On the device only** (`client/src/pages/jobs/device.ts`): what was opened,
  what was hidden (with Undo) and the list an opening was opened from, so the
  next one is one key or tap away (`j`, `k`). Pages already loaded are kept for
  the tab, so Back returns to the same row.
- **Words**: pay with only a top figure says "Up to"; a last date is counted in
  calendar days; more than four places are folded as "Pune, Chennai, Noida +9".
- Tests: `tests/jobs-member.test.js`.

### Pass of 2026-12-22: more openings, read more exactly

- **Registry**: 372 → 591 companies (617 feeds). The new ones are employers
  with offices in India whose own job boards were found by web search
  (Workday, Oracle, Greenhouse, Lever, Ashby, SmartRecruiters, Workable), each
  in `content/jobs/companies-overrides.json` with its reason. All carry
  `verify: true`: none of them could be read from the build container, so each
  stays hidden until the live server has read real openings from it. A board
  that never answers turns to "broken" in Admin → Jobs and is never shown.
  "500+ companies" may be written only when Admin → Jobs counts 500 live.
- **Readings** (`tests/jobs-supply.test.js`): every city of a list is kept;
  places abroad with Indian names (Hyderabad in Sindh, NCR in the
  Philippines) are not India; "smart contract" is not contract work;
  "Engineer II" has a level; company revenue, budgets and customer counts are
  not pay; "up to 10 LPA" is a top, not a start; ages and contract lengths
  are not experience.
- **Better readers reach stored openings**: raise `READER_VERSION`
  (`pipeline.js`) whenever `normalize.js` reads better. Each stored opening is
  then read again once, a few a run, and corrected with no "Updated" mark;
  `src_hash` tells the company's own changes from ours. Staff corrections stay.
- **Big boards fill sooner**: while new postings are still unread the company
  is read again after 6 minutes, and an unfinished read never saves its ETag.
- **Check** no longer flags one title listed many times when each has its own
  requisition number in the company's own system.
- One feed per job system per company: two feeds of one kind under one company
  would close each other's openings (`storeRun`), so list the second as its
  own company.

### Left

1. Indian companies with their own portals (TCS, Infosys, Wipro, Flipkart,
   PhonePe…) need careers-site readers, one at a time, each checked live
   against the portal's terms. Not built here: those hosts are blocked in the
   build container, so a reader could not be checked against the real page
   (§5.8 forbids guessing its shape). A portal whose terms forbid automated
   reading is skipped and listed here with the reason.
2. Resumes and eligibility (phase 2 in §16). Matching by the member's own skills, saved searches and alerts are built (above).
3. Owner review of the feed and the opening page (J4) before more pages.

### Blockers and notes

- **Network in the build container**: most `*.myworkdayjobs.com` hosts are
  refused by the session allowlist and the allowed ones answer 429 there, so
  Workday tenants for NVIDIA, Intel, Mastercard, PayPal and Walmart are listed
  with `verify: true` and go live only after their first successful fetch on
  the real server. Salesforce and Adobe were checked.
- In the container, Node needs `NODE_USE_ENV_PROXY=1` and the jobs network
  layer `JOBS_VIA_PROXY=1` (dev only).
- `client/package-lock.json` has an unrelated local change: never commit it.
