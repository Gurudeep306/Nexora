# Nexora Engineering — the blueprint

Read `README.md` first. This file decides **why** and **what for**. The other
files decide how.

## 1. Purpose

**Make anyone understand how real software works, end to end: what each part
does, why it was designed that way, and what actually happens when it runs,
until they can explain it, predict it, and fix it when it breaks.**

Why this purpose:

- AI now writes most syntax. What companies test, and what people lack, is
  understanding. Interviews ask questions like these:
  - What really differs between GET and POST?
  - What is a CORS preflight?
  - Why should an API be idempotent?
  - What happens between pressing Enter and seeing a page?
  - How does an index make a query fast?
  - What does a JWT protect, and what doesn't it?
- Today this knowledge is scattered across specifications, blog posts,
  videos and interview lists, mostly as text and still pictures. Some tools
  simulate parts of it (`FEATURES.md` B12), but we found none that lets you
  **watch it happen on real software end to end, change it, break it, and
  prove you understood it.**

What it is not: a syntax course, an HTML/CSS course, a video library, or a
list of questions to memorise.

## 2. Who it is for

0. **Complete beginners** who have never programmed. They start at Module 15
   ("Start from zero"): ideas shown running, never syntax. The course is
   meant to take someone from zero to building and running a real product.
1. **Students and freshers preparing for software jobs** (the main group).
   They need to answer "how does this work and why" in interviews.
2. **Working developers** who use frameworks daily without knowing what is
   inside, and want to fill the gaps.
3. **People who build with AI** and must judge whether what it produced is
   right, safe and fast.

## 3. The outcome: what a learner can do at the end

Each is measured, never assumed:

| Ability | How it is measured |
|---|---|
| **Explain** any part of a web or app system in their own words | Explain-back, scored against the lesson's points |
| **Predict** what a system will do before it runs | Predictions inside lessons, recorded |
| **Find the cause** of a failure from its symptoms | Incident cases (Module 9 and inside modules) |
| **Answer** the standard interview questions with reasons | The interview drill at the end of every lesson |
| **Design** a system and defend its trade-offs | Module 11 capstones in the chaos lab |
| **Design code** that survives a change, and test it | Module 13: the change request and the machine-coding run |
| **Direct AI and verify its work** | The AI check in every lesson, Module 12, the codebase challenge |
| **Build a real product from an idea, by hand or with AI**, and run it on the internet | Module 14, the Build track: the same hidden checks judge either path |

The learner's work also becomes **evidence an employer can trust**: replays
of how they reasoned, seeded so answers can't be copied (`VALUE.md` V1, V2).
A learner's record of these becomes a **Proof page** they can share (phase
P27): what they explained, predicted, fixed and designed. It records work done
on NexoraGuru; it does not certify who did it.

## 4. The ten rules every lesson follows

(Why these rules: `PEDAGOGY.md`, the learning research they come from.)

1. **A real question first.** Every lesson opens with something the learner
   has seen and can't yet explain. ("Why does refreshing a payment page warn
   you before sending again?") Never "Today we learn POST".
2. **Visible and alive.** Every idea has a live view of the thing happening:
   the real request with its real headers, the real rows, the real query plan,
   the real order of events, computed at that moment from something running.
   No video, no recorded animation, no fixed picture (`PRESENTATION.md` §1).
   Animations explain; they never decorate (site rule). **Picture first,
   code second** (`VISUALS.md` §7): every idea is seen working before any
   code appears; code comes in short slices tied to the picture, and the
   pictures are designed illustrations of each part's insides, never just
   boxes and lines. **As deep as a top university course** (`UNIVERSITY.md`):
   every lesson has a "Go deeper" layer and every module a lab.
3. **Real, and honest about what is real.** Each view is labelled with one of:
   - **Live:** really running in your browser or on our lab server.
   - **Recorded:** real traffic, recorded and replayed by our engine, used
     only where nothing can be shown live (the raw bytes of a packet
     capture). The learner's own DNS lookup, TLS hello and timings are shown
     live instead (`FEATURES.md` B13).
   - **Model:** our teaching engine, built to show the inside of real systems
     faithfully, and tested against the real thing.
4. **Predict → see → explain.** At key moments the learner predicts first,
   then the system shows the truth, then the lesson explains why.
5. **Every line of code is explained.** Lesson code is short. Every line is
   linked to its effect: select a line and its effect lights up; select an
   effect and its line lights up.
6. **The AI explains on request, never instead of the lesson.** The lesson is
   complete without it. "Ask about this" sends the exact state on screen to
   Guru, which answers about that state, in English, Hindi or Hinglish, and
   never reveals a check's answer.
7. **Original.** Our own words, examples, code and pictures. Facts come from
   the standards (RFC numbers, the HTML and ECMAScript specifications,
   official documentation), cited at the point of use. No other course's text,
   diagrams or structure.
8. **Earned, not ticked.** A lesson is done only after its predictions, its
   AI check, its check and its interview drill (the site's rule for notes
   lessons).
9. **Interview-ready.** Every lesson ends with the real interview questions on
   its topic, answered by pointing at what the learner just saw.
10. **The site's look and speed rules apply** (`AGENTS.md`): the calm look,
    solid boxes, light, dark and 360 px, reduced motion, no lag, 0 axe
    violations.

## 5. Where it lives

- **One set of addresses, all under `/engineering`** (the flagship
  destination, `PRESENTATION.md` §2):
  - the hub: `/engineering`;
  - a module: `/engineering/<nn>-<slug>` (for example `/engineering/02-http`);
  - a lesson: `/engineering/<id>-<slug>` (for example
    `/engineering/02-01-refresh-warning`);
  - interview practice `/engineering/interview`, labs `/engineering/labs/<lab>`,
    build `/engineering/build`, the daily incident `/engineering/daily`.
- It is also a subject in **Courses**, named "Nexora Engineering" (the map
  already has a subject "Software Engineering & Testing", so the plan's first
  name, "Software engineering", would have shown two nearly equal boxes;
  P08, `RISKS.md` R49). Its chapters are the curriculum's modules in study
  order and its lessons the published ones (`scripts/courses/build-tree.mjs`):
  `/courses/engineering` and anything under it **redirect** to the same
  address under `/engineering`, keeping `?query` and `#hash` (the site's
  `Moved` pattern in `App.tsx`), so there is only ever one address for a
  page. Links are built with one helper, `engineeringHref()`, never written by
  hand.
- Lessons open in the site's one **reader** (lesson list left, "On this page"
  right) with the lesson's stage in the reading column, breaking out to the
  wide width (`--nr-wide`). Their routes are added to `isReaderRoute`, so
  they use the whole window with no Dock, like other reading pages.
- It appears in Explore (`pages/explore/features.ts`) and the lesson search
  index (`lib/lessonSearch.ts`).

(The owner may change the name and place before phase P02; see §6.)

## 6. Decisions for the owner (defaults used until answered)

1. **Name:** "Nexora Engineering", also the subject's name in Courses (see §5).
2. **Place:** a subject in Courses, as in §5.
3. **Server code shown in lessons:** JavaScript, because it runs in every
   browser. Key snippets also get a Python version later.
4. **Language of explanations:** lesson text in English. "Ask about this"
   answers in English, Hindi or Hinglish, as Guru does today.
5. **Two extra free addresses for the lessons that need a second origin or a
   second site:**
   - `lab.nexoraguru.in`, our own lab server under a new name, for
     cross-origin lessons (CORS). Browsers treat it as a different *origin*
     but the *same site* as nexoraguru.in. The owner adds one DNS record.
   - A page on GitHub Pages (`<name>.github.io`), for cross-*site* lessons
     (CSRF, SameSite cookies). Browsers treat `github.io` addresses as
     separate sites, which a subdomain of ours can never be. Free; the owner
     turns GitHub Pages on for one repository.
   Exact steps for both are written in phase P13's first pull request.
   The live probes also need, once: a Cloudflare API token limited to DNS
   edits for nexoraguru.in (for the wildcard certificate of the fresh
   connection probes) and a rebuilt Caddy with its layer-4 add-on, both free,
   with exact steps in phase P29.
6. **Children's data under India's DPDP law** (`RISKS.md` R15): before
   13 May 2027, a site-wide check with a lawyer on age, parental consent and
   the education exemptions. Until then the course follows the privacy rules
   in R15.
7. **Try before signing up** (`PRESENTATION.md` §4): may the hub, lesson
   00-01 and the live connection lab be used without an account (passing
   private mode, progress kept in the browser until sign-up)? Default: yes.
8. **An "Engineering" item in the main navigation, and a default Dock pin for
   new members.** Default: yes.
9. **Public concept pages for search** (`PRESENTATION.md` §7): may one public
   page per concept and interview question (with a live mini-view) pass
   private mode? Default: yes.
10. **The licence of our lessons.** Default: all rights reserved for lesson
    text and code, with embeds and share links allowed by the terms of use.
11. **When Hindi lesson text comes.** Default: Modules 0–2 in Hindi after
    Release 2 ("Ask about this" already answers in Hindi and Hinglish).
