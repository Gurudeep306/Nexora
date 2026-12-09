# Nexora Engineering — risks, findings and decisions

Every serious risk found while planning, what the research showed, and what
was decided. When a new risk is found, add it here first, then change the
plan. Nothing here is deleted; a risk that is settled stays, marked settled,
so later sessions know why the plan is the way it is.

Status: **open** (needs a spike in phase P00 or more evidence), **settled**
(decided, and the plan changed), **watch** (accepted, with a check that
catches it if it gets worse).

---

## R1. The in-browser server cannot set real cookies — settled

**Finding.** A response made inside the browser (by a Service Worker) cannot
carry `Set-Cookie`: it is a forbidden response header in the Fetch standard,
so browsers drop it (W3C ServiceWorker issue #837; MDN, Set-Cookie). Every
session, login and cookie lesson would have failed on the original design.

**Decision.** The Sandbox no longer depends on the real browser's hidden
machinery. Lessons use the **Nexora Browser model** (`ENGINES.md` §2): a
visible browser that implements cookies (RFC 6265 and its update), the HTTP
cache (RFC 9111), redirects, history and reload, and CORS checks (the Fetch
standard), with every cookie and cache entry shown on screen. Real-browser
behaviour is shown separately, on the lab server, in the learner's own
browser (R2).

## R2. A real browser's refresh warning is not the same everywhere — settled

**Finding.** Reloading a page that came from a POST inside an embedded frame
behaves differently by browser: Chrome resends without asking, Safari asks
(WHATWG HTML issue #6600). The pilot lesson relied on the real dialog
appearing.

**Decision.** The lesson's main path uses the Browser model, which follows
what the standard asks for (user agents should make the user aware before
repeating an unsafe request; RFC 9110, §9.2.1) and is the same for everyone.
"**Try it in your real browser**" opens the shop on the lab server in a new
tab (top level, not a frame), where the learner sees their own browser's
real dialog. The lesson says plainly that browsers differ in some cases and
shows how. Phase P00 records each major browser's real behaviour (spike S6) so
the lesson's statements are exact.

## R3. Service Workers in the desktop app — settled

**Finding.** WebKit (the Mac app's web view) refuses Service Worker
registration on custom app schemes such as `tauri://`; it allows them on
`http://localhost`. Our app serves pages from `http://127.0.0.1:47821`, which
should work, but it adds a moving part to the core of every lesson.

**Decision.** Removed from the core: with the Browser model (R1), no lesson
needs a Service Worker. The site's existing worker (push alerts) is not
touched by this course.

## R4. Recording HTTP/3 (QUIC) with full decryption — open

**Finding.** Wireshark can decrypt QUIC from Chromium when key logging is on
(Chrome 89 and later), but users report cases where the handshake decrypts
and later packets do not.

**Decision.** Spike S4 must produce one complete, fully decrypted HTTP/3
recording in CI, using Chromium driven by Playwright with `SSLKEYLOGFILE`
set. If it can't be done reliably, the HTTP/3 parts of 01-05 use a Model
view (labelled), built from the QUIC standard (RFC 9000 and RFC 9114), and
TLS and HTTP/2 stay Recorded.

## R5. The JavaScript engine's speed and async code — settled, measured in S1

**Finding.** quickjs-emscripten's "asyncify" build is about twice the size
and runs at about 40% of the plain build's speed; ordinary `async` functions
and promises work in both builds. Crossing between the engine and the page is
the expensive part.

**Decision.**

- Use the plain (sync) build only. Our host never makes QuickJS wait
  synchronously for the page; promises, timers and the event loop are run
  inside the engine by our host.
- Instrumentation writes its events into an array inside the engine, which
  the host collects in batches (not one crossing per step).
- `Date`, `Math.random` and timers are replaced by seeded, deterministic
  versions, so every run can be replayed exactly.
- Spike S1 measures the 10,000-steps-in-under-a-second target on a phone
  profile.

## R6. Drawing busy scenes smoothly — settled, measured in S5

**Finding.** No rigorous recent benchmark exists, but reports agree that SVG
slows down once a few hundred elements animate at once, and that canvas holds
up much longer.

**Decision.**

- Nexora Motion (SVG) draws lesson scenes, which have fewer than about 200
  moving items.
- Busy simulations (the chaos lab, thousands of requests) draw traffic as
  flows on a canvas layer (as the site's `effects/Specks.tsx` does), with
  counts and rates as numbers, never one element per request.
- Spike S5 measures both on a mid-range phone profile and records the real
  limit in `TECH.md`.

## R7. Building our own database is large — watch

**Risk.** NexoraDB is the biggest engine. If it slips, Module 6 slips.

**Decision.** It is built in two stages (storage, B+tree and planner first;
then MVCC, the log and isolation), each tested against Postgres, and Module 6
lessons are split to match, so the first half can ship before the second.
The rest of the course doesn't depend on it.

## R8. Writing about 100 complete lessons — watch

**Risk.** The standard is high and the count is large. Rushing would lower
quality; going slowly could stall the course.

**Decision.** The authoring workflow in `LESSON-SPEC.md` §7: each lesson is
drafted from its outline by an agent, reviewed for completeness and
correctness by a reviewer from a different model family, checked by the
machine gates, and spot-checked by the owner. The owner's approval of the
pilot sets the bar once. Module order puts the most interview-valuable
modules first (2, 0, 1, 3, 4, 5, 6).

## R9. Free AI providers run out or answer badly — watch

**Risk.** "Ask about this", Teach it back, the drill scoring and the
workbench all use free AI providers, which have daily limits and vary in
quality.

**Decision.**

- Every lesson is complete without AI (`BLUEPRINT.md`, rule 6).
- AI features use a fair daily share per learner and say plainly when it is
  used up.
- Scoring uses the existing Explain-back (which quotes the learner's words
  for every point) rather than a free judgement.
- The Why chain, the checks and the views never use AI, so the core can't be
  wrong because a model was.

## R10. Prompt injection through code shown to the AI — settled

**Risk.** "Ask about this" sends the learner's code to Guru. A comment in
that code could try to give the AI instructions.

**Decision.** The snapshot is sent as data, clearly fenced, and Guru's
instructions say code is never an instruction. A test plants such a comment
and checks nothing changes (phase P09).

## R11. The model browser drifting from real browsers — watch

**Risk.** Browsers change. A model that was right could become wrong.

**Decision.** Differential tests run every scenario of the Browser model
against real Chromium, Firefox and WebKit (Playwright) on the lab server, in
CI and in the weekly health job. A difference is either a known,
documented browser difference (shown to learners as such) or a bug to fix.

## R12. Large recordings of runs (time travel) — settled

**Risk.** Recording every step of long runs could use a lot of memory.

**Decision.** Runs are capped (steps and time, per engine), and stored as
seed plus inputs plus knob settings; anything not on screen is replayed from
those rather than kept. Saved runs go to IndexedDB, with a size cap.

## R13. The lab server is a public part of the live server — settled

**Risk.** The lab's real shop accepts requests from anyone's browser (and,
for the cross-site lessons, from our GitHub Pages page). Done carelessly, it
could be abused, fill the server, or touch real accounts.

**Decision.**

- Lab data lives only in memory, per visitor, keyed by a lab-only cookie, and
  expires after one hour; there is a cap on visitors and orders, and the
  oldest are dropped first. Nothing is written to the database.
- Strict rate limits per address. No real payments, emails or external calls,
  ever: "pay" only records a pretend order.
- The lab never reads or sets the site's sign-in cookie. On
  `lab.nexoraguru.in` it is a different host; under `/lab` on the main
  address its cookies are scoped to the `/lab` path and have their own names.
- The lab's paths pass the site's private mode (like `/reset/<token>` and
  `/pad/<token>` do), and only those paths.
- The cross-site page on GitHub Pages only ever targets the lab, and says on
  the page that it is a teaching demonstration. GitHub's acceptable use
  policy allows dual-use educational security content and forbids using it as
  attack infrastructure; ours attacks nothing but our own lab. If that ever
  changes, Cloudflare Pages (`*.pages.dev`, also a separate site) is the
  fallback.

## R14. Lessons that become wrong when the world changes — watch

**Risk.** A browser, a standard or a common practice changes, and a lesson
quietly becomes wrong.

**Decision.** The `verified` date on every lesson, the citation checker,
the browser differential suite, the monthly recordings and the weekly health
job (`FEATURES.md`, Part A). A lesson not verified for 12 months is flagged
on the staff page for review; Module 12 (AI), which changes fastest, is
flagged after 6 months.

## R15. Learners under 18, and India's data protection law — open (owner and legal check)

**Finding.** Under India's Digital Personal Data Protection Act, 2023, a
child is anyone under 18. Processing a child's personal data needs
verifiable consent from a parent (Section 9(1); Rule 10 of the DPDP Rules,
2025), and tracking, behavioural monitoring and targeted advertising directed
at children are barred, with exemptions in the Rules (Section 9(3); Rule 12).
According to commentary on the notified Rules, the children's-data rules
apply from 13 May 2027. Some of our learners (school students preparing
early) may be under 18. This is a site-wide matter, not only this course's;
this plan is not legal advice.

**Decision for this course (privacy by design, whatever the outcome):**

- Collect only what learning needs: progress, predictions, drill answers. No
  advertising, no third-party trackers, no selling or sharing.
- The misconception map and review serve the learner's own learning and are
  visible to them; they can see, export and delete them (one button).
- Staff analytics are aggregate and anonymous (`FEATURES.md`, A5).
- For a learner the site knows to be under 18, personal learning features
  that remember behaviour (the misconception map, review) are kept **on their
  device** (IndexedDB), not on our server, until the site has a verified
  parental consent flow.
- **Owner action, before 13 May 2027:** a site-wide check with a lawyer on
  age, consent and the Rule 12 exemptions for education. Flagged on the
  owner's list.

## R16. Accessibility of moving, interactive views — settled

**Finding.** WCAG 2.2 requires a way to pause, stop or hide moving content
that starts by itself and lasts more than five seconds (2.2.2, Level A), and
recommends that motion caused by interaction can be turned off (2.3.3, Level
AAA; technique C39, `prefers-reduced-motion`). Interactive pictures are also
easy to make unusable by keyboard.

**Decision.** `UX.md` §5: learner-paced stories (no autoplay), reduced motion
honoured, every event reachable by keyboard, a step list for screen readers,
colour never the only signal, axe and a keyboard-only pass in every lesson's
gates.

## R17. Speed on low-end phones and mobile data — open (spike S9)

**Finding.** Most of the site's traffic in India is on mobile; JavaScript
costs more to start on Android phones than on laptops (LinkedIn Lite's
measurements; HTTP Archive's 2025 Web Almanac on page weight); no
authoritative India-specific budget exists.

**Decision.** `UX.md` §7: budgets set from our own measurements (S9) on a
mid-range phone profile with throttled 4G, heavy engines only on demand with
their size shown first, and data-saver respected. CI fails a lesson that
breaks its budget.

## R18. Proving our engines right with the same tests the real products use — settled

**Finding.** Official, openly licensed test suites exist for what our
engines imitate:

- **web-platform-tests** (the browsers' shared tests; dual licence, of which
  we take the W3C 3-clause BSD option) for cookies, Fetch, CORS and
  navigation;
- **sqllogictest** (SQLite's database-neutral SQL tests; the author offers
  GPL, BSD, MIT or CC0, and asks for no attribution) for NexoraDB's query
  results (it does not cover transactions or concurrency, which keep their
  own tests);
- **test262** (the ECMAScript conformance suite) to prove our instrumentation
  never changes what JavaScript does;
- HTTP caching tests (Mark Nottingham's cache-tests, licence to verify in
  S10) for the Browser model's cache.

**Decision.** Each engine runs the relevant subset in CI, alongside its own
tests (`ENGINES.md`). These suites are used only for testing and are never
shipped to learners. Licences are re-checked in spike S10.

## R19. Quoting the standards — settled

**Finding.** The IETF's guidance (RFC 8721, advice to the IETF Trust) is
that excerpts of RFCs may be quoted unmodified, at any length and in any
context, with translations allowed; the Trust Legal Provisions (TLP 5) are the
governing text.

**Decision.** Lessons may quote a standard's exact words with attribution
and section number. We still explain in our own words; quotes are kept for
definitions where the exact wording matters.

## R20. Others build similar tools — watch

**Finding.** Interactive system-design simulators with traffic and failure
injection exist (Vetora, systemdesignsimulator.org, SyDe, several open-source
projects), and AI interview tools are multiplying.

**Decision.** Never claim a feature is unique unless it is checked. Our
difference is the whole chain (real code, Why chain, exact replay, two
worlds, the misconception map, proof of understanding) and the standard of
explanation. A yearly review compares our features with the field and
updates `FEATURES.md` §12 honestly.

## R21. Missing what Indian interviews actually test — settled

**Finding.** Many Indian product companies (Flipkart, Swiggy, Meesho, Ola
and others, per 2026 preparation guides and candidate reports) run a 90-minute
machine-coding or low-level-design round judged on class design, SOLID,
patterns and working code; a newer format gives candidates an existing
codebase and an AI assistant. The first curriculum had neither, nor testing.

**Decision.** Company names appear only to describe public interview
formats, with no logos and a note that NexoraGuru is not affiliated with
them. Module 13 (design and testing, including the machine-coding
round and the codebase challenge), lessons 09-08 and 09-09 (cloud and
orchestration), and links to the site's OS, CN, DBMS and DSA subjects instead
of repeating them. The curriculum is reviewed against fresh interview reports
once a year.

## R22. Engines change under lessons — settled

**Risk.** An engine improvement could silently change what a published
lesson shows.

**Decision.** Engines carry versions; each lesson records the engine versions
it was verified with; the lesson's end-to-end run compares its key events
(the ones its text describes) with a stored copy and fails on any change, so
an engine change is never published without the lessons it affects being
re-verified.

## R23. The animation library is not yet ready for this course — settled

**Finding.** Nexora Motion is a strong base (staged three-beat changes,
measured text, geometry tests), but: it trims long labels with an ellipsis
(teaching labels must never be cut, and translations are longer); its tests
check where each transition starts and lands, not the frames in between; and
the site's own animation audit still lists open arrow, text and label issues.

**Decision.** Phase P01, Motion readiness, comes before any engineering
view: wrapping labels,
mid-transition tests, stability tests, a pseudo-language long-label test, and
the open audit issues fixed for every primitive this course reuses
(`VISUALS.md` §4 and §6). No engineering view is built until it passes.

**Done in P01 (2026-12-08).** Measured over every animation on the site
(16 library lessons, 167 DSA lessons, 926 GATE solutions; 760 and 330 px):

- **Between the pictures.** Before P01, 26 problems in the library lessons
  and 277 in 20 DSA animations: neighbours swapping in a row passed through
  each other (the old arc lifted 23 px for 52 px boxes) and left the stage;
  records re-slotting crossed. Now 0 in every set, in English and in the
  pseudo-language with wrap on.
- **Stability.** Without foresight, 1,052 problems in 28 DSA animations
  (structures pushed aside when another grew or appeared). With foresighted
  layout, now the player's default, 0 everywhere. 1,108 of 1,116 runs keep
  their exact stage size; the rest grow by at most 1.58× in height.
- **Labels.** Arrow labels on labels or under arrows, and pointer tags on
  each other: 405 problems in 24 DSA and 303 in 24 GATE animations. Now 0 in
  every set.
- Teaching labels can wrap (`textMode: 'wrap'`); the pseudo-language makes
  every label 40% longer for the tests.

## R24. Fetching a learner's public repository from our server — settled

**Risk.** "Your own project" can fetch a public repository by address. A
server that fetches any address it is given can be abused to reach internal
services or to download huge files (server-side request forgery).

**Decision.** Only `https://github.com/<owner>/<repo>` addresses are
accepted, fetched only from GitHub's own archive host, with no redirects
followed to anywhere else; a size limit (20 MB compressed), a time limit
(20 s), a per-learner daily limit, and the archive streamed straight to the
learner's browser, never stored. Everything else is refused with a plain
message. Uploading a folder from the learner's own computer needs no server
at all.

## R25. Live network probes on our own server — open (spike S11)

**Risk.** The live DNS resolver and the TLS hello reader (`FEATURES.md` B13)
need our server to send DNS queries over UDP and to read TLS connections in
our own code before the usual web server does. Cloud networks sometimes block
outgoing UDP to port 53, and putting our own code in front of TLS needs a
separate address or port. Done carelessly, a resolver can also be abused.

**Facts about our server** (`docs/deploy/SERVER.md`): one Azure VM; Caddy
answers every HTTPS connection with Let's Encrypt certificates; DNS is at
Cloudflare in "DNS only" mode (no proxy in front), so the server really does
receive each browser's own TLS hello. But Caddy terminates TLS itself, so our
code can't read the hello unless Caddy passes that connection through.

**Decision.** Spike S11 checks, on the real server, that outgoing DNS
queries work, and that Caddy built with its free layer-4 add-on (caddy-l4,
built with xcaddy) can pass connections for `hello.lab.nexoraguru.in` to our
code **unread, on port 443** (college and office firewalls often block other
ports), while every other name is served by Caddy as today. The fresh
connection probes (`FEATURES.md` B13) need a wildcard certificate for
`*.probe.nexoraguru.in`, which Let's Encrypt issues only through a DNS
challenge; Cloudflare's free API does it with a scoped token the owner
creates once (stored sealed on the server, never in the repository). If
pass-through fails, the panel shows what Caddy can report (the negotiated
TLS version, cipher and ALPN) instead of the full hello, labelled. The resolver only answers names the learner types, validates
them, limits rate per learner, never follows into private address ranges,
and sends nothing but ordinary queries. If either check fails, that part uses
the Model view built from the standards, labelled, and the rest stays live.

## R26. First-run experience and sign-up — open (owner's decision)

**Finding.** Letting people learn before signing up raised Duolingo's daily
active users by about 20% (a figure its executives reported); asking for
sign-up first is cited as a common reason people leave.

**Decision.** `PRESENTATION.md` §4: the hub and the first lesson work without
an account, if the owner allows those paths through private mode
(`BLUEPRINT.md` §6, decision 7).

## R27. AI-written code is often unsafe — settled

**Finding.** Veracode's 2025 study of over 100 models on 80 tasks found that
models chose an insecure way to write the code in about 45% of tasks, and
failed against cross-site scripting in 86% of the relevant ones, with newer
and larger models no better (vendor research on curated tasks, not real
codebases).

**Decision.** Every "with AI" step in the course runs the security checklist
and the hidden security checks before the learner may accept AI code; the
AI check in every lesson often uses exactly these failures (`FEATURES.md`,
Parts C and E).

## R28. Proof can't show that no one helped — settled

**Risk.** A replay (`VALUE.md` V1) shows exactly what happened inside the
course, but nothing can prove that nobody helped outside it (another
person, an AI on another device). Overclaiming would mislead employers.

**Decision.** The Proof page and every shared replay say plainly that they
record work done on NexoraGuru and do not certify identity or independence.
Seeded variants (V2) make copied answers useless; consistency across many
replays is the real signal. Employer-run challenges (VALUE §4) state their
own conditions.

## R29. Sharing learners' work with colleges and employers — settled

**Risk.** Replays and readiness reports are personal data; sharing them
needs consent, and for under-18s parental consent (R15).

**Decision.** Nothing is shared without the learner choosing to share it,
item by item, revocably; teachers see a student's details only after the
student joins their class and agrees; employers only see what a candidate
sends them. Aggregate class views never single out a student. Under-18
learners can't share outside their class until the site has verified
parental consent.

## R30. A free-model interviewer may judge badly — watch

**Risk.** The interview simulator (`VALUE.md` V3) runs on free AI providers,
whose quality varies.

**Decision.** Scoring never depends on the model's judgement alone: system
design follow-ups are triggered by the simulation's real results, fundamentals
use fixed structured questions and written rubrics, and every score shows the
rubric points with the learner's quoted words (as Explain-back does). If no
free provider is available, the simulator runs in rubric-only mode and says
so.

## R31. Trying to build everything before anyone sees anything — settled

**Risk.** Dozens of phases and over a hundred lessons could take a very
long time; a project
that only ships at the end risks never shipping, and learns nothing from real
learners on the way.

**Decision.** `RELEASES.md`: the work ships in releases, each a complete,
excellent slice that people can use and share. Release 1 is the smallest
slice that shows what makes this course different. Every later release adds
modules and features in the order of the phases.

## R32. Private mode and being found — open (owner's decision)

**Risk.** The site has a private mode. Try-before-signing-up, share pages,
embeds and public concept pages all need some pages to be public; without
them, the course is much harder to find.

**Decision.** The owner decides (`BLUEPRINT.md` §6, decisions 7 and 9). The
public paths are listed exactly, pass private mode the same way the reset and
pad pages do, carry no personal data, and are covered by the site crawl.

## R33. Embeds and share pages — settled

**Risk.** Embedded views run on other people's sites and could be abused
(heavy traffic, misleading framing) or leak data.

**Decision.** Embeds are read-only scenarios with no learner data and no
tracking, rate-limited, cached, with a visible link back and the Live,
Recorded or Model label; share pages show only what the learner chose, and
the learner can revoke a share at any time. **Shared projects** (whose pages
run in the App preview) carry a fixed banner naming their author ("code
written by @name, running in a sandbox"), run under a policy that forbids
sending forms or requests anywhere outside the sandbox, and can be reported;
three reports hide one until staff review it, as video explanations do.

## R34. Measuring "your" request in the desktop app — settled

**Risk.** In the desktop app, pages come from the app's local bridge on
127.0.0.1, so the page's own timings measure the bridge, not the internet;
showing them as "your connection" would be wrong.

**Decision.** In the app, the live panel measures direct requests from the
app's window to the lab (allowed by the lab's CORS and timing headers for
the app's origin) and labels them "measured from the NexoraGuru app".

## R35. X-ray any website — settled

**Risk.** A server that fetches any address on request can be abused: to
reach private networks (server-side request forgery), to attack a site
through us, or to download huge files.

**Decision.** Only `http`/`https` addresses whose every resolved address is
public (private, loopback, link-local and cloud metadata ranges refused,
checked again after each redirect); one GET per request, at most 5
redirects, 10 s, 2 MB read and then dropped; no cookies or credentials
sent; an honest user agent naming NexoraGuru's X-ray and its purpose; a
per-learner and per-target rate limit; nothing stored except a share
snapshot the learner chooses to make.

## R36. Capacity and cost on a small server — settled

**Finding.** The site runs on one Azure VM (2 vCPU, 1 GB RAM, 2 GB swap)
paid from student credit (`docs/deploy/SERVER.md`). Azure includes the first
100 GB a month of outgoing data free, then charges per GB. A successful launch
post can bring thousands of visitors in hours; serving multi-megabyte engines
from the VM would use the free allowance and the memory quickly.

**Decision.**

- Large static files are served from our own Cloudflare Pages host
  (`TECH.md` §1, rule 5), not the VM.
- The lab (probes, X-ray, the lab shop) runs as its own process with a
  memory cap and per-endpoint concurrency limits, so it can never take the
  site down; when it is busy, the course degrades as
  `REVIEW-PERSPECTIVES.md` §13 says.
- Phase P39 load-tests the hub and the lab, rehearses a launch, and writes
  a launch-day checklist (what to watch, how to switch heavy features to
  their fallbacks).
- The owner keeps an eye on the student credit and the VM's size; moving to
  a bigger or another free host is a site-wide decision, outside this plan.

## R37. A compromised library update — settled

**Risk.** A third-party package update could carry malicious code to every
learner (a supply-chain attack).

**Decision.** Exact versions and a committed lock file; `npm audit` in CI;
every dependency update reviewed with its changelog and licence in its own
pull request; no new packages with install scripts unless reviewed; all
third-party code behind our adapters (`TECH.md` §1), so a bad package can
be replaced quickly.

## R38. The same run giving different results in different browsers — settled

**Finding.** ECMAScript leaves functions such as `Math.exp`, `Math.sin` and
`Math.pow` approximate. V8 and SpiderMonkey use different ports of fdlibm,
JavaScriptCore mostly uses the system maths library, and documented bugs show
last-bit differences between browsers and even between an engine's
interpreter and its JIT. Seeded variants, replays, signed proofs and the
simulator all assume the same inputs give the same events everywhere; with
these functions they wouldn't.

**Decision.** Engine cores use only exactly-specified operations and our own
deterministic maths (`CONTRACTS.md` C1), integer microseconds for time and our
own integer random generator; a lint rule forbids the approximate `Math`
functions in `engines/*/core/`; and a cross-browser determinism test runs
fixed seeds of every engine in Chromium, Firefox and WebKit (Playwright) and
requires byte-identical canonical event logs. Learner code inside jsrun is
safe already: QuickJS brings its own maths library in WebAssembly.

## R39. Translators can't work in our file format — settled

**Finding.** Weblate (free to self-host, and free hosted for libre projects)
and other professional tools read standard formats such as XLIFF 2.0 and
JSON; we found no support for a custom Markdown block format like ours.

**Decision.** An XLIFF 2.0 export and import for every lesson and the
interface words (`LESSON-SPEC.md` §5), checked for lost blocks and
placeholders.

## R40. Retelling real companies' outages — settled

**Risk.** Recreating famous incidents (`FEATURES.md` B16) could misstate
facts or be unfair to the companies and engineers involved.

**Decision.** Only incidents with a detailed public report by the company
itself; every fact cited to that report and checked in the correctness
review; our own words and simulation (no copied text or diagrams);
blameless tone (systems and decisions, never individuals); the case states
that it is a teaching reconstruction, simplified where noted.

## R43. Dense labelled figures in a longer language — watch

**Finding (P01, 2026-12-08).** One existing figure, the DSA lesson
`math-pascal-table`, draws two labelled arrows into every cell of a dense
table. In English every label has a clear place. In the pseudo-language
(every word 40% longer), 20 labels in some frames still sit on a cell, even
with the table's gaps as wide as its widest label. Every other figure on the
site keeps its labels clear in both languages.

**Decision.**
- The pseudo-language label test skips that one figure, by name, with this
  reason in the test.
- Every other check (geometry, stability, mid-transition) still covers it in
  both languages.
- Course views never put a labelled arrow into every cell of a table: such
  a scene uses one label per row or column, or a legend chip beside the
  table.

---

<!-- Risks 41 and 42 are added by phase P00's pull request (#343). -->

## R43. A design simulator's numbers mistaken for real ones — settled

**Risk.** In the Design Studio (`FEATURES.md` B18), learners may read the
simulator's latencies and costs as what a real system would do, or the
simulator may be subtly wrong (queueing mistakes are easy to make and hard
to see). Several free simulators already exist; ours must be clearly better,
not just another one.

**Decision.** Every result is labelled Model; every block's numbers are
ranges with cited sources, shown in its panel; the simulator is verified
against closed-form queueing results and Little's law (`ENGINES.md` §6),
and Little's law is checked on every learner run (a run that breaks it is
reported as a bug, never shown as a result); results are shown as
comparisons (before and after a change) more than as absolute numbers. The
method's steps are the ones common to published system design guides,
written in our own words; no other tool's text, diagrams or examples are
copied.

## The spikes of phase P00 (each answers a risk with numbers)

| Spike | Question | Pass |
|---|---|---|
| S1 | QuickJS (plain build) with our batched instrumentation: speed on a mid-range phone profile | 10,000 steps recorded in under 1 s |
| S2 | CodeMirror 6 on a real phone and in the desktop app's web views (WebKit, WebView2) | Typing, selection and the on-screen keyboard work |
| S3 | PGlite in Node (the reference for NexoraDB's tests) and in the browser for real-SQL lessons: download size, start time | Recorded in `TECH.md`; loads only when a data lesson opens |
| S4 | One fully decrypted HTTP/3 recording from Chromium with key logging, in CI | Every packet decrypted, or the fallback in R4 is chosen |
| S5 | Motion (SVG) vs a canvas layer on a mid-range phone profile | The real element limit recorded |
| S6 | The real refresh-after-POST behaviour in current Chrome, Firefox and Safari, top-level and in a frame | Recorded with screenshots; the pilot's wording matches |
| S7 | dagre vs ELK on the Module 11 diagrams and the Project map | The clearer one chosen, with screenshots |
| S8 | web-tree-sitter grammars: size and parse speed on a 200-file project in the browser | Under 3 s on a mid-range laptop profile |
| S9 | The pilot lesson's page and engines on a mid-range Android profile with throttled 4G: download size, time to interactive, memory | Budgets in `UX.md` §7 set from the numbers |
| S10 | Licences of web-platform-tests, sqllogictest, test262 and the HTTP cache tests at their current versions; a first subset of each running against a stub engine | Recorded in `TECH.md` |
| S11 | On the real server: outgoing DNS queries to a root server; Caddy with caddy-l4 passing `hello.lab.nexoraguru.in` to our code on port 443; a wildcard certificate for `*.probe.nexoraguru.in` through Cloudflare's DNS API; a fresh-connection probe from a phone on mobile data and from a college network (`RISKS.md` R25) | All work, or the fallback in R25 is chosen and recorded |

## Sources for these findings

- W3C ServiceWorker issue #837, "Support modifying cookies on an intercepted
  fetch": https://github.com/w3c/ServiceWorker/issues/837
- MDN, Set-Cookie header:
  https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Set-Cookie
- WHATWG HTML issue #6600 (reloading pages that came from a POST):
  https://github.com/whatwg/html/issues/6600
- WebKit refusing Service Workers on a custom scheme in a Tauri app:
  https://github.com/monochrome-music/desktop-app/issues/14 and
  https://bugs.webkit.org/show_bug.cgi?id=206741
- Decrypting QUIC from Chromium in Wireshark:
  https://groups.google.com/a/chromium.org/g/proto-quic/c/ipE8nq8MSgc and
  https://ask.wireshark.org/question/27348/quic-decrypt-problem
- quickjs-emscripten build variants (asyncify size and speed):
  https://github.com/justjake/quickjs-emscripten
- DPDP children's data (commentary on the Act and Rules):
  https://www.livelaw.in/articles/dpdp-child-data-rules-demand-edtech-platforms-555317,
  https://ksandk.com/data-protection-and-data-privacy/childrens-data-protection-under-indias-dpdp-rules/
- WCAG 2.2, Pause, Stop, Hide: https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide
  and Animation from Interactions: https://w3c.github.io/wcag/understanding/animation-from-interactions
- web-platform-tests licence: https://github.com/web-platform-tests/wpt/blob/master/LICENSE.md
- sqllogictest: https://www.sqlite.org/sqllogictest/doc/trunk/about.wiki and
  https://sqlite.org/sqllogictest/doc/tip/COPYRIGHT.md
- RFC 8721 (quoting IETF documents): https://rfc-editor.org/rfc/rfc8721
- Mobile performance: https://engineering.linkedin.com/blog/2018/03/linkedin-lite--a-lightweight-mobile-web-experience
- Duolingo delayed sign-up: https://taplytics.com/blog/duolingo-ab-test-onboarding
- Veracode 2025 GenAI Code Security Report:
  https://www.veracode.com/press-release/ai-generated-code-poses-major-security-risks-in-nearly-half-of-all-development-tasks-veracode-research-reveals/
- Resource Timing: https://developer.mozilla.org/en-US/docs/Web/API/PerformanceResourceTiming/domainLookupStart
- Evidence for VALUE.md: see that file's sources.
- Evidence for the perspectives review: see `REVIEW-PERSPECTIVES.md`.
- Maths differences between JavaScript engines: https://macwright.com/2020/02/14/math-keeps-changing,
  https://bugs.webkit.org/show_bug.cgi?id=62629, https://bugzilla.mozilla.org/show_bug.cgi?id=1380031
- Weblate formats and hosting: https://weblate.org/features
- WCAG 2.2.1 Timing Adjustable: https://www.w3.org/WAI/WCAG22/Understanding/timing-adjustable.html
- quickjs-emscripten module loader: https://github.com/justjake/quickjs-emscripten
- JSON Canonicalization Scheme: https://www.rfc-editor.org/rfc/rfc8785
- roadmap.sh's growth: https://www.starterstory.com/roadmap-sh-breakdown and
  https://www.flagsmith.com/podcast/roadmap-sh
- Embeddable explainers: https://ncase.me/nutshell/
- Vertical slices: https://en.wikipedia.org/wiki/Vertical_slice
- Resource Timing zeros on reused connections: https://developer.mozilla.org/en-US/docs/Web/API/PerformanceResourceTiming/domainLookupStart
- Let's Encrypt challenge types (wildcards need DNS-01): https://letsencrypt.org/docs/challenge-types/
- GitHub acceptable use, active malware or exploits: https://docs.github.com/en/site-policy/acceptable-use-policies/github-active-malware-or-exploits
- TLS fingerprint pages: https://browserleaks.com/tls
- SVG vs canvas reports: https://www.yworks.com/blog/svg-canvas-webgl,
  https://apexcharts.com/blog/svg-vs-canvas-charts
- PGlite's single-transaction design: https://github.com/electric-sql/pglite/issues/323
  and the Zeta-Lite paper, https://arxiv.org/html/2609.01818v1
