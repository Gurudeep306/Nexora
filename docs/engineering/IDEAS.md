# Nexora Engineering — new ideas, scored

Every new idea is written here first and scored, so the plan only grows by
what is clearly worth it. An idea is **promoted** into the plan (with its own
place in `FEATURES.md`, the curriculum or a phase) only if it scores high on
value and fit, and its cost and risk are acceptable. Everything else stays
here, with the reason, so it is never lost and never re-argued.

**Scores** (1 low – 5 high): **Value** to learning or to the learner;
**New**: how rare it is elsewhere; **Fit**: how well it uses what we already
build; **Cost** (5 = cheap); **Risk** (5 = safe). Evidence is named where it
exists.

## Promoted

### N1. Be the system (role reversal) — promoted

The learner **plays a part of the system** while everything else runs for
real: be the server (requests arrive in the Nexora Browser; the learner
chooses the status, headers and body, and the browser reacts exactly as a
real one would, including caching, cookies and redirects they set); be the
DNS resolver (answer queries and watch caching and TTLs play out); be the
load balancer (route arriving requests and watch queues and latency); be the
database (decide which transaction waits).

- **Evidence:** a controlled study of role-play for teaching network
  protocols reported average gains of 20.6 points against 6.9 for the control
  group (IPSJ, pretest–posttest design); role-play of software components is
  used to raise engagement in architecture courses (Georgas, ASEE).
- **Why it fits:** our engines already decide what the other side does; a
  "learner-driven" part just takes the learner's choice instead of code.
- Value 5 · New 4 · Fit 5 · Cost 4 · Risk 5.
- **In the plan:** `FEATURES.md` B15; a "Be the system" step in at least one
  lesson per module (`LESSON-SPEC.md` §2); phase P40.

### N2. Famous incidents, recreated — promoted

Real, publicly documented outages rebuilt as runnable detective cases: the
learner sees the symptoms the engineers saw, investigates with the views,
finds the cause, and compares their path with what really happened. Our own
words and our own simulation; facts from the companies' public post-incident
reports, cited; told blamelessly.

- Candidates (each checked against its own public report before writing):
  a web firewall rule whose pattern matching backtracked without limit and
  took CPUs to 100% across a whole network (Cloudflare, July 2019); a
  mistyped maintenance command that removed far more storage servers than
  intended, also taking down the status page that depended on them (AWS S3,
  February 2017); a database incident during a replication problem, with
  backups that didn't work as expected (GitLab, January 2017).
- **Evidence:** detective cases build debugging judgement (`FEATURES.md` B8);
  public postmortems are a widely used teaching resource (the community list
  at github.com/danluu/post-mortems).
- Value 5 · New 4 · Fit 5 · Cost 3 · Risk 4 (accuracy and fairness: R40).
- **In the plan:** `FEATURES.md` B16; incident cases placed in Modules 6, 7
  and 9 (`CURRICULUM.md`), built through the module procedure.

### N3. Your next best step (an adaptive path) — promoted

After each lesson, the course suggests the single best next step for this
learner: a review of a misconception they still hold, the lesson that fills a
gap the drill exposed, or the next lesson when they are ready. It uses an
**interpretable** model of what the learner knows (per-skill mastery from
their predictions, checks and drills, in the style of Bayesian knowledge
tracing), so every suggestion says why ("because you predicted a POST is
safe to repeat").

- **Evidence:** a 2024 meta-analysis of 45 studies found medium to large
  positive effects of AI-enabled adaptive learning on learning outcomes; a
  randomised study found adaptive problem sequencing raised unassisted exam
  performance by 0.15 standard deviations, through more engagement.
- **Why it fits:** we already record every prediction, check and drill, and
  every wrong option is tied to a named misconception.
- Value 4 · New 3 · Fit 5 · Cost 3 · Risk 4.
- **In the plan:** `FEATURES.md` B17; phase P41 (after Release 2, when there
  is enough data across modules).

## Not promoted yet (kept, with reasons)

| Idea | Scores (V·N·F·C·R) | Why not now |
|---|---|---|
| **Scenario on demand**: a learner asks "what happens when I upload a file to cloud storage?", an AI composes a scenario from our engine building blocks, and the engines run it for real | 5·5·4·2·2 | Powerful but risky: the AI-written explanation could be wrong even when the engines are right. Revisit after Release 4, with every generated scenario labelled and its text checked against the run |
| **Job description to path**: paste a job description, get the readiness map's gaps and a path | 4·2·4·4·4 | Useful and small; build it as part of the readiness map (P36) rather than as its own feature |
| **"State of the Indian web"**: a yearly aggregate report of security headers and HTTPS on popular Indian sites, from X-ray | 3·4·4·3·2 | Good for discovery, but naming companies' security weaknesses needs care; aggregate only, after legal review |
| **Phone as a second screen**: the stage on the laptop, controls and predictions on the phone by QR | 3·3·5·4·5 | Already covered for classrooms (live class predictions); revisit for solo learners if usability tests ask for it |
| **The web's history, runnable**: the same request through HTTP/0.9, 1.0, 1.1, 2 and 3 in the Browser model | 4·4·5·3·5 | Merged into the "How it evolved" timelines (`FEATURES.md` A6), which become runnable when the Browser model supports the older versions |
| **3D or augmented-reality views** | 2·3·1·1·3 | Rejected: decoration, not explanation (`BLUEPRINT.md` rule 2) |
| **Sonification** (hearing traffic) | 1·4·2·3·4 | Rejected: no evidence it helps understanding here |
| **The exported project in the learner's language** (from P31, 2026-12-09): the README, test and comments that export writes (`scripts/engineering/export-template/files/`) are English; they could come from the message catalogue like the lessons | 3·2·4·4·5 | Small, but only worth it once lessons exist in a second language (`LESSON-SPEC.md` §5); until then every learner reads the course in English |

## Sources

- Role-play for network protocols (IPSJ): https://ipsj.ixsq.nii.ac.jp/records/189639/export/bibtex
- Role-play of software components (Georgas, ASEE): https://peer.asee.org/22503.pdf
- AI-enabled adaptive learning meta-analysis (2024): https://journals.sagepub.com/doi/10.1177/07356331241240459
- Adaptive sequencing randomised study: https://hamsabastani.github.io/llmRL_doe.pdf
- Bayesian knowledge tracing: https://arxiv.org/html/2105.15106v4
- Public postmortems collection: https://github.com/danluu/post-mortems
- Cloudflare's 2019 outage report: https://blog.cloudflare.com/tag/post-mortem
