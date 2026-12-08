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
  videos and interview lists, mostly as text and still pictures. No platform
  lets you **watch it happen on real software, change it, break it, and prove
  you understood it.**

What it is not: a syntax course, an HTML/CSS course, a video library, or a
list of questions to memorise.

## 2. Who it is for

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

A learner's record of these becomes a **Proof page** they can share
(Phase 7): what they explained, predicted, fixed and designed.

## 4. The ten rules every lesson follows

1. **A real question first.** Every lesson opens with something the learner
   has seen and can't yet explain. ("Why does refreshing a payment page warn
   you before sending again?") Never "Today we learn POST".
2. **Visible.** Every idea has a live view of the thing happening: the real
   request with its real headers, the real rows, the real query plan, the real
   order of events. Animations explain; they never decorate (site rule).
3. **Real, and honest about what is real.** Each view is labelled with one of:
   - **Live:** really running in your browser or on our lab server.
   - **Recorded:** a real connection, recorded and replayed (for layers a
     browser cannot show, such as DNS, TCP and TLS).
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
   check and its interview drill (the site's rule for notes lessons).
9. **Interview-ready.** Every lesson ends with the real interview questions on
   its topic, answered by pointing at what the learner just saw.
10. **The site's look and speed rules apply** (`AGENTS.md`): the calm look,
    solid boxes, light, dark and 360 px, reduced motion, no lag, 0 axe
    violations.

## 5. Where it lives

- A subject in **Courses**: "Software engineering", address
  `/courses/engineering`. A lesson is `/courses/engineering/<lesson-id>`.
- Lessons open in the site's one **reader** (lesson list left, "On this page"
  right) with the lesson's views in the reading column, breaking out to the
  wide width (`--nr-wide`).
- The interview drills are also gathered on one practice page,
  `/courses/engineering/interview`.
- It appears in Explore (`pages/explore/features.ts`) and the lesson search
  index (`lib/lessonSearch.ts`).

(The owner may change the name and place before Phase 1; see §6.)

## 6. Decisions for the owner (defaults used until answered)

1. **Name:** "Nexora Engineering", the subject "Software engineering".
2. **Place:** a subject in Courses, as in §5.
3. **Server code shown in lessons:** JavaScript, because it runs in every
   browser. Key snippets also get a Python version later.
4. **Language of explanations:** lesson text in English. "Ask about this"
   answers in English, Hindi or Hinglish, as Guru does today.
5. **A second web address for the lab server** (`lab.nexoraguru.in`), needed
   only for the cross-origin lessons (CORS, cookies across sites). It is free,
   but the owner adds one DNS record (exact steps in `BUILD-PLAN.md`, 5.1).
