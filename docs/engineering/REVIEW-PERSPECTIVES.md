# Nexora Engineering — the plan seen from every side

A record of inspecting the whole plan from each point of view that matters,
what each found, and what changed. Repeat this review before every release
and add what it finds here.

## How to read this

Each perspective lists the questions asked, what was found, and where the
plan now answers it. "Changed" means the plan was changed in this review.

## 1. A complete beginner

- *Does the course assume words they don't know?* Yes: the course skips
  syntax, but some learners don't know what a server, a request or a database
  is. **Changed:** lesson 00-00, "The words you need", a short interactive
  primer (`CURRICULUM.md`, Module 0), and every lesson's glossary links.
- *Is it overwhelming?* Learner-paced steps, one idea per section, "In depth"
  folded (`PEDAGOGY.md` §5, `LESSON-SPEC.md` §1).

## 2. An experienced developer

- *Will it bore them?* The placement check and the expert form fold worked
  steps (`PEDAGOGY.md` §4); "In depth" sections and the labs (X-ray any
  website, your own code) serve them.

## 3. A student on a cheap phone and mobile data

- *Will it load and run?* Speed budgets from measurements (`UX.md` §7, spike
  S9); heavy engines only on demand with their size shown first; data-saver
  respected; phone layouts for every view (`ENGINES.md` §10).

## 4. A learner who uses a screen reader or keyboard only

- WCAG 2.2 AA plus 2.3.3; step lists; keyboard paths; shortcuts only when
  the stage has focus (`UX.md` §5).

## 5. A learner more at home in Hindi (or another language)

- Built for translation from the start (`LESSON-SPEC.md` §5). **Changed:**
  the owner chooses when Hindi lesson text comes (`BLUEPRINT.md` §6, decision
  11; default: Modules 0–2 in Hindi after Release 2).

## 6. A teacher or college

- Classroom features (`VALUE.md` V5). **Changed:** colleges that use Moodle
  (growing fast in India) or another learning system can add the course
  through the LTI 1.3 standard (an optional step in phase P35).

## 7. An employer

- *Can I trust a replay?* **Changed:** replays are signed by our server when
  the work is finished, so any later change is detectable (`VALUE.md` V1,
  phase P36); they still state honestly what they cannot prove (`RISKS.md`
  R28).

## 8. Someone trying to abuse it

- Lab abuse, request forgery, X-ray abuse, prompt injection, embeds: R10,
  R13, R24, R33, R35. **Changed:**
  - **Shared projects could show a fake login form** in their preview: shared
    previews carry a fixed banner naming the author ("code written by
    @name, running in a sandbox"), run with a policy that forbids sending
    forms anywhere outside the sandbox, and can be reported (`RISKS.md` R33).
  - **Supply chain:** a compromised library update could reach learners.
    Pinned versions, a committed lock file, `npm audit` in CI, every update
    reviewed with its changelog and licence, no new install scripts
    (`RISKS.md` R37).

## 9. A lawyer

- Children's data (R15), sharing (R29), quoting standards (R19), test-suite
  licences (R18). **Changed:**
  - **Our content's licence** is the owner's decision (`BLUEPRINT.md` §6,
    decision 10; default: all rights reserved for lessons, with embeds and
    share links allowed by their terms of use).
  - **Company names** in the readiness map are used only to describe public
    interview formats, with no logos and a note that NexoraGuru is not
    affiliated with them (`RISKS.md` R21).

## 10. The owner, paying for it

- *What does it cost to run?* The site runs on one small Azure VM (2 vCPU,
  1 GB RAM) paid from student credit; Azure gives 100 GB a month of outgoing
  data free, then charges. A busy launch serving multi-megabyte engines could
  use that up and overload the server. **Changed:** large static files
  (engines, WebAssembly, fonts) are served from **our own copy on Cloudflare
  Pages** (`static.nexoraguru.in`, our account, where static requests are free
  and unlimited), not from the VM; the lab runs as a separate process with
  memory and concurrency limits; and a launch-readiness phase load-tests and
  rehearses (`RISKS.md` R36, phase P39).

## 11. The agents and sessions who build it

- Phases, contracts, fakes, the checker (`phases/README.md`). **Changed:**
  every engine phase also writes `engines/<name>/README.md` for future
  maintainers: how it works, how to debug it, how to extend it.

## 12. A search engine

- *Can it read the public pages?* Client-rendered React pages are often
  indexed late or blank. **Changed:** public concept pages are pre-built as
  plain HTML at build time (phase P37, `RISKS.md` R32).

## 13. "What if a part breaks?"

**Changed:** what the learner sees when each dependency fails:

| Fails | What the learner sees |
|---|---|
| The lab (live probes, X-ray) | The live panel shows the browser's own timings only, labelled; X-ray says it is resting; lessons fall back to their Model views |
| Free AI providers | Lessons, views, the Why chain and checks are unaffected; "Ask about this" answers from the engine record or says AI is resting; the interview simulator runs rubric-only (R30) |
| Our server | The desktop app keeps working offline except progress sync, the lab and AI; progress syncs when it returns |
| An old browser without a needed feature | A plain message naming the feature and suggesting an update, never a broken page |
| An engine error on the learner's device | The view shows "This step couldn't run" with a retry and "Report a mistake", and the error (never the learner's code) is reported (phase P10) |

## 14. Twenty years from now

- Principles over products; sources and verified dates; self-checks
  (`FEATURES.md` Part A). **Changed:** Module 12 (AI) changes fastest, so it
  is reviewed every six months, not yearly (`RISKS.md` R14).

## 15. The learner's wellbeing

- **Changed:** no dark patterns: no guilt-trip notifications, no fake
  urgency, streaks with a free pause day, notifications only if the learner
  turns them on (`PRESENTATION.md` §9).

## Sources for this review

- Azure outbound data (first 100 GB free each month): https://azure.microsoft.com/en-in/pricing/details/bandwidth/
- Cloudflare Pages (static requests free and unlimited): https://developers.cloudflare.com/pages/functions/pricing/
- React apps and search indexing: https://searchengineland.com/how-to-fix-technical-seo-issues-on-client-side-react-apps-455124
- LTI 1.3 and Moodle: https://docs.moodle.org/dev/LTI_1.3_support, https://moodle.com/in/?p=519
