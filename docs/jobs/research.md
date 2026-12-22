# Jobs: research notes

The findings behind [`README.md`](README.md), with sources, gathered
2026-12-20. Many details below come from second-hand pages (scraper vendors,
blogs); those are marked **(second-hand)** and must be checked against the
provider's own page before the matching source is switched on. The source
registry records that check (`terms_checked_at`, README §4.6).

Some official documentation hosts (Greenhouse, Ashby, SmartRecruiters
developer pages and the feeds themselves) were not reachable from the
research environment, so their endpoints are taken from consistent
second-hand descriptions and must be confirmed in step J1.

---

## 1. Job systems' public feeds

- **Lever**: the official `lever/postings-api` README documents
  `GET api.lever.co/v0/postings/SITE` (`mode`, `skip`, `limit`, `location`,
  `commitment`, `team`, `department`, `level`, `group`), fields including
  `country`, `workplaceType`, `salaryRange`, `hostedUrl`, `applyUrl`, an EU host
  `api.eu.lever.co`, and states that published postings are public and may be
  read by third parties. Application POSTs are limited to 2/s.
  https://github.com/lever/postings-api
- **Greenhouse**: `GET boards-api.greenhouse.io/v1/boards/{token}/jobs`
  (`content=true` adds descriptions, HTML-escaped), one answer per board, no
  key for reads **(second-hand)**.
  https://medium.com/@sevicdev/integration-with-greenhouse-public-jobs-api-b548b23ad867 ,
  https://github.com/cleanfeedsapi/greenhouse-jobs-api
- **Ashby**: `GET api.ashbyhq.com/posting-api/job-board/{name}?includeCompensation=true`,
  whole board in one answer, only published listed jobs **(second-hand)**.
  https://apify.com/zinin/ashby-jobs-feed.md
- **SmartRecruiters**: the official docs say the Posting API supports API-key
  authentication; scrapers report the per-company postings list answers
  without one. Check before use.
  https://developers.smartrecruiters.com/docs/posting-api
- **Workday**: the careers page's own JSON search,
  `{tenant}.wd{N}.myworkdayjobs.com/wday/cxs/{tenant}/{site}/jobs` (POST,
  limit/offset), max ~2,000 results per search, per-IP rate limits, some
  tenants behind Cloudflare **(second-hand)**. Not a published API: use last.
  https://apify.com/arman-bd/workday-jobs-scraper
- **Workable, Recruitee, Personio**: public careers endpoints exist;
  Workable and Personio listings lack full descriptions **(second-hand)**.
  https://apify.com/santamaria-automations/career-site-jobs-scraper.md
- **Zoho Recruit, Keka**: career sites read by third parties, no official
  public API found; Darwinbox: nothing found. Adapters only if enough of our
  companies use them.

## 2. Legality and terms

- **hiQ v. LinkedIn**: the Ninth Circuit held (2022) that the CFAA's
  "without authorization" does not reach public pages, but the district
  court then found hiQ **breached LinkedIn's User Agreement**, and the case
  ended (Dec 2022) with a $500,000 judgment and an injunction against
  scraping LinkedIn. Lesson: terms of use bind; don't copy from sites whose
  terms forbid it.
  https://en.wikipedia.org/wiki/HiQ_Labs_v._LinkedIn ,
  https://www.morganlewis.com/blogs/sourcingatmorganlewis/2022/12/linkedin-v-hiq-landmark-data-scraping-suit-provides-guidance-to-data-scrapers-and-web-operators
- **Naukri and other Indian boards**: no permission to republish found; only
  scraper vendors offer their data. Excluded.
- **Google for Jobs `JobPosting`**: markup must match the visible page;
  expired jobs must drop the markup or set `validThrough`; `directApply`
  says whether you can apply on that page. That makes career-page JSON-LD
  a dependable Tier 2 source, and is the format our own opening pages will
  publish.
  https://developers.google.com/search/docs/appearance/structured-data/job-posting ,
  https://developers.google.com/search/blog/2021/07/job-posting-updates
- **India's DPDP Act 2023 and Rules 2025** (notified 13 Nov 2025): consent
  managers from about Nov 2026; notice, consent, security and breach duties
  from about 13 May 2027. Notices must be standalone, clear and state the
  purpose. Build to them now.
  https://yourstory.com/2025/11/digital-personal-data-protection-dpdp-rules-2025-rollout-over-18-months ,
  https://www.tribuneindia.com/news/business/govt-notifies-digital-personal-data-protection-rules-rollout-in-phases-specified-obligations-for-data-fiduciaries

## 3. Job boards' APIs

- **Adzuna**: terms limit free use to publishing Adzuna listings; commercial
  use needs prior agreement; each listing must carry a "Jobs by Adzuna" label
  (≥ 116×23 px) linking to Adzuna.
  https://assets.applytosupply.digitalmarketplace.service.gov.uk/g-cloud-15/documents/702167/617913156478105-terms-and-conditions-2026-01-29-2009.pdf
- **Arbeitnow**: free, no key **(second-hand)**.
- **Remote OK**: name and link the source with a followed link; no logo
  without permission **(second-hand)**.
- **Himalayas**: link back and name them; don't pass their jobs to other job
  sites **(second-hand)**.
- **Jobicy**: credit with a link **(second-hand)**.
- **Remotive**: reportedly forbids republishing **(second-hand)**; excluded
  unless they agree.
  https://apify.com/lepidata/remote-jobs.md , https://apify.com/borasipahi/remote-jobs-scraper
- **National Career Service (ncs.gov.in)**: API integrations exist with state
  portals, but no public developer API was found.
  https://dge.gov.in/dge/sites/default/files/2024-02/NCS_E-Newsletter_January_2024.pdf

## 4. PSU and government hiring (CSE)

- For GATE 2027, sources agree on NTPC, GAIL, POWERGRID and NPCIL notices; they
  disagree on IOCL, ONGC and BHEL (some moved to their own tests). Dates differ
  between aggregator sites. **Only the bodies' own notices count**, which is
  why the plan reads the official page every year rather than keeping a fixed
  rule. https://engineering.careers360.com/articles/psu-recruitment-through-gate ,
  https://www.gatexplore.com/psu-recruitment-gate-cse/
- NIC Scientist B 2026 (Advt NIC/SCB/2026/1): 243 posts, 168 in CS & IT, GATE
  2024–2026 scores; CERT-In Scientist B 2026: 133 posts through GATE and
  interview **(second-hand; confirm on nic.gov.in and cert-in.org.in)**.
  https://www.careerpower.in/blog/nic-scientist-b-recruitment-2026 ,
  https://www.pw.live/gate/exams/cert-in-scientist-b-recruitment-2026

## 5. Dedupe

- Textkernel: an average job ad is reposted 2–5 times; duplicates can be
  50–80% of postings.
  https://www.textkernel.com/newsroom/online-job-postings-have-many-duplicates-but-how-can-you-detect-them-if-they-are-not-exact-copies-of-each-other/
- MinHash + LSH over word shingles (≥ 3 words works better for job ads),
  then an exact check on candidates. https://skeptric.com/near-duplicate-review
- CareerBuilder's production system (Apollo, ICDMW 2017) and patent: fingerprint
  matches alone can wrongly merge distinct jobs; keep a reviewable merge.
  https://computer.org/csdl/proceedings-article/icdmw/2017/3800a177/12OmNC17hUn ,
  https://patents.google.com/patent/US8099415

## 6. Ghost jobs, scams and what students hate

- Greenhouse found 18–22% of posts are roles companies aren't trying to fill;
  an analysis of US JOLTS data puts openings with no hire at about 30%.
  https://www.cpapracticeadvisor.com/2025/11/12/ghost-jobs-up-to-1-in-3-job-listings-dont-result-in-hires/173044/ ,
  https://www.entrepreneur.com/business-news/ghost-job-listings-on-the-rise-how-to-spot-avoid-experts/485494
- India: ghost listings on LinkedIn, Naukri, Indeed and even company portals
  rose ~25% year on year; Naukri users report recruiter spam after applying;
  premium resume access has been abused by scam gangs.
  https://englishstageapi.zeenews.com/personal-finance/are-you-applying-to-a-job-that-doesn-t-even-exist-1-in-4-listings-could-be-fake-in-2025-2981595.html ,
  https://businesstoday.in/latest/trends/story/linkedin-naukri-nothing-short-of-horror-frustrated-job-seeker-on-how-job-platforms-in-2025-are-sucking-soul-460167-2025-01-09 ,
  https://www.inkl.com/news/india-s-poor-job-landscape-stung-by-growing-scams
- Scam signs (MHA/I4C advisory and reporting): fees called "registration",
  "security deposit", "document verification", "training"; offers before
  interviews; personal email ids; urgency; requests for biometrics or IDs.
  Report at cybercrime.gov.in.
  https://www.thequint.com/coronavirus/faq/home-ministry-advisory-how-to-recognise-and-avoid-falling-for-online-job-scams-faq ,
  https://newsable.asianetnews.com/amp/india/mha-warns-job-seekers-of-fake-online-interviews-ai-biometric-scams-articleshow-gy3y9qr
- LinkedIn auto-closes listings after 6 months, which is why "checked every
  hour against the company's own system" is our main promise.

## 7. Trackers

Simplify (autofill and automatic tracking), Huntr (a board of cards, activity
timeline, contacts), Teal (a table, unlimited free tracking). None knows
eligibility, Indian PSUs or the student's verified skills.
https://bestjobsearchapps.com/articles/en/teal-vs-huntr-vs-simplify-best-by-use-case

## 8. Resume parsing

- **OpenResume** parser: pdf.js text items with position and boldness →
  lines → sections (keyword fallback) → per-field feature scoring, picking the
  highest-scoring item; runs in the browser. The model for our non-AI parser.
  https://github.com/xitanggg/open-resume (check the licence before reusing code)
- Layout-aware AI pipeline (arXiv 2510.09722, Oct 2025): field-level F1 from
  0.927 (naïve) to 0.946, and 0.919 → 0.959 on a harder mixed-language set; a
  fine-tuned small model reached 0.964; long free-text fields are the weak spot.
  https://arxiv.org/abs/2510.09722
- ResumeBench (open set of 300 resumes, deterministic field F1; run by a
  resume-tool company): top systems about 85–87 F1. A useful extra test set.
  https://github.com/careerflow/ResumeBench
- Rule-based skill matching alone scores low on free text (SwissText 2026),
  so the skill dictionary needs aliases, context and the AI second pass.
  https://publications.idiap.ch/attachments/papers/2026/Vasquez-Rodriguez_SWISSTEXT2026_2026.pdf
- The server already has `unpdf` and the client `pdfjs-dist`.

## 9. Skills taxonomies

- ESCO: EU content under CC BY 4.0; web-service API and a local API.
  https://esco.ec.europa.eu/en/use-esco/use-esco-services-api
- O*NET: database for use in products, with CC BY 4.0 attribution to
  USDOL/ETA; "Hot technologies" from job postings.
  https://onetcenter.org/dl_files/tools_technology_readme.pdf

## 10. Logos

- Clearbit's free logo URL was shut down in December 2025.
  https://developers.hubspot.com/changelog/upcoming-sunset-of-clearbits-free-logo-api
- Logo.dev: free plan needs an attribution link for commercial use; fair use
  forbids bulk downloading and proxying.
  https://docs.logo.dev/platform/attribution , https://docs.logo.dev/platform/fair-use
- Brandfetch Logo API: free, no attribution, 1M requests/month; programmatic
  downloading not permitted; caching needs a custom setup.
  https://docs.brandfetch.com/logo-api/guidelines , https://docs.brandfetch.com/logo-api/overview
- Simple Icons: CC0 brand SVGs (https://github.com/simple-icons/simple-icons).

## 11. Mail access

- Gmail: `gmail.readonly`, `gmail.metadata`, `gmail.modify` are restricted
  scopes; storing or sending that data from servers requires a security
  assessment. https://support.google.com/cloud/answer/13464325 ,
  https://developers.google.com/workspace/gmail/api/auth/scopes
- CASA assessment is yearly; reported costs from about $500–$4,500 a year,
  higher with a full penetration test; weeks to complete **(second-hand;
  sources disagree on the tier)**.
  https://deepstrike.io/blog/google-casa-security-assessment-2025 ,
  https://bright-softwares.com/blog/en/google-workspace/the-50000-gmail-add-on-myth-what-google-s-casa-certification-really-costs
- Microsoft Graph `Mail.Read` works for personal Outlook accounts; other
  organisations' users may need admin consent and a verified publisher.
  https://learn.microsoft.com/en-us/answers/questions/1193893/is-it-possible-to-retrieve-my-personal-account-mai
- Cloudflare Email Routing → Email Worker can receive mail for an address and
  pass it on; free tier covers 100,000 Worker requests a day.
  https://developers.cloudflare.com/email-service/api/route-emails/email-handler/ ,
  https://blog.cloudflare.com/announcing-route-to-workers

## 12. Telegram

Bots: about 1 message/second per chat, 20 messages/minute in a group (and,
in practice, a channel), about 30 messages/second across chats; 429 with
`retry_after` when over. https://core.telegram.org/bots/faq

## 13. Security

- pdf.js CVE-2024-4367: a crafted PDF could run script when `isEvalSupported`
  was on (the default) in versions up to 4.1.392; fixed in 4.2.67 by removing
  eval. https://github.com/advisories/GHSA-wgrm-67xf-hhpq
- SSRF: allowlists first; reject odd IP encodings; DNS rebinding beats checks
  that resolve the name separately from the connection, so check and pin the
  address actually connected to.
  https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html ,
  https://infosecwriteups.com/bypassing-ssrf-protections-a-10-000-lesson-from-slack-6cff022a44a6
- Prompt injection (OWASP LLM01:2025), including indirect injection through
  documents the model reads; defences are layered (fixed output, least
  privilege, checks outside the model). https://genai.owasp.org/llmrisk/llm01-prompt-injection/
