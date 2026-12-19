# Nexora Engineering — how a lesson is written

The exact format, the writing standard, translation, the authoring workflow,
and the gates every lesson passes before it is published. `lessons/02-http/01-refresh-warning.md`
is the worked example; when this file and the example disagree, this file
wins and the example is fixed.

## 1. The standard of explanation

**Complete, never cut short. Clear, never cluttered.**

A lesson explains its topic fully. By its end, the learner knows:

- **what happens**: every step of the mechanism, in order, with nothing
  skipped;
- **why it was designed that way**: the problem it solves, and what would go
  wrong without it;
- **every term**, defined the first time it appears (and in the shared
  glossary);
- **the edge cases and the limits**: where the rule stops applying;
- **the common mistakes and misconceptions**, named and corrected;
- **the trade-offs**: what each choice costs;
- **the source**: the standard or official documentation, cited at the point
  of use;
- **how it is asked in interviews**, with a complete model answer.

How the completeness stays easy to read:

- **One idea per section**, each with its own heading, its picture next to
  it, and short paragraphs.
- **Plain words first, the exact term second**: "the browser asks again
  before resending (this is called a *non-idempotent* request)".
- **The view does the showing; the text does the explaining.** Text never
  describes in words what the learner can see; it explains why.
- **"In depth" sections** carry the extra detail an expert would add (rare
  cases, history, exact wording of the standard). They are part of the lesson
  and are written fully, but folded, so the main line stays easy to follow.
  The checks may draw on them; the interview drill may too.
- **No filler**: no "In this lesson we will…", no repeated summaries, no
  jokes, no emoji.

## 2. The parts of a lesson

| Part | Purpose | Contents |
|---|---|---|
| **Question** | Why this matters | The real situation, in one or two sentences, and what the learner will be able to explain by the end |
| **Explore** | See it | The live view; the learner drives it (send, change, run); short guidance on what to try |
| **Predict** (2–4, placed inside Explore and Explain) | Commit before seeing | A question with options or a value; the view then shows the truth; a short "why" for every option, right or wrong |
| **Explain** (several sections) | Understand it | The complete explanation, section by section, each tied to the view; the code walked line by line |
| **In depth** (folded sections) | The expert's detail | As in §1 |
| **Break it** | See the failure | One real mistake made on purpose, its result watched, then fixed |
| **Be the system** (at least one lesson per module) | Learn by playing a part | The learner takes the place of one component (server, resolver, balancer, database) while the rest runs; their choices drive the real engines (`FEATURES.md` B15) |
| **AI check** | Trust, but verify | An AI-written answer or code on this topic with a real, typical mistake; the learner finds it; the engine proves it by running it; the corrected version and the prompt that would have avoided it (`FEATURES.md`, Part C) |
| **Mistakes** | Unlearn the wrong ideas | The common misconceptions, each stated and corrected |
| **Check** | Prove it | 5–8 questions about what was seen and explained, each with the reason for every option; written with parameters so each learner gets a seeded variant, every variant checked automatically (`VALUE.md` V2) |
| **Interview drill** | Say it | The real interview questions; the learner answers in their own words (Explain-back), then sees a complete model answer |
| **Sources** | Trust it | The standards and documents used, with section numbers |

**Expert form.** Learners who passed the module's placement check get each
lesson with the worked steps folded (`PEDAGOGY.md` §4); predictions, Break
it, AI check, check and drill stay. No extra writing is needed: the player
folds the Explain sections marked `worked` in `lesson.json`.

A lesson is done (`BLUEPRINT.md`, rule 8) when the learner has made every
prediction, answered the AI check and the check, and given an Explain-back
answer to at least one drill question.

## 3. Files

```
content/engineering/<module>/<lesson>/
  lesson.json        the structure: no prose, the same in every language
  en.md              the English text
  hi.md, …           other languages, added later (same block ids)
  code/<file>.js     the lesson's code (comments in it are message ids, see §5)
  scenes.ts          scripts that drive the views (no prose)
  deeper.ts          run checks of the Go deeper problems, when any is checked by running
  variants.ts        the check's seeded variants, when a check answer is "variant" (§6 rule 16)
content/engineering/<module>/lab/
  lab.json           the module's lab: starter files, visible and hidden test ids, limits
  en.md              the task and one line per test (blocks "task" and "test <id>")
  starter/<file>.js  what the learner starts from
  visible.ts         the visible tests, run in the browser for feedback
src/engineering/labs/<module>.js   the hidden tests (server code only, RISKS.md R46)
```

### `lesson.json`

Plain JSON (the comments below explain the fields here only; the real file
has none, and its schema is `scripts/engineering/lesson.schema.json`).

```jsonc
{
  "id": "02-01",
  "slug": "refresh-warning",
  "module": "02-http",
  "version": 1,                         // raised when the lesson changes meaningfully
  "verified": "2026-12-20",             // the last date every fact was checked against its source
  "draft": true,                        // waiting for the owner's approval (§7): staff only, left out of lists and search
  "minutes": 25,                       // honest estimate including Explore
  "labels": ["live"],                  // live | recorded | model
  "engines": { "sandbox": "1.0", "browser": "1.0" },   // engine versions this lesson was verified with (RISKS.md R22)
  "code": ["code/server.js", "code/server-prg.js", "code/server-key.js"],   // walked line by line
  "support": ["code/pages.js", "code/catalog.js"],   // part of the app, shown in the Project map, one line of purpose each
  "steps": [
    { "id": "question", "kind": "question", "scene": "shopOpen" },
    { "id": "explore-1", "kind": "explore", "scene": "sendBoth",
      "slice": { "file": "code/server.js", "from": 12, "to": 16,   // the code this step highlights
                 "links": { "12": "postArrow", "13": "body", "14": "ordersStore",
                            "15": "thanksReply", "16": "thanksReply" } } },   // each shown line → the part of the picture it changes
    { "id": "predict-1", "kind": "predict", "scene": "refreshBoth",
      "options": ["a", "b", "c", "d"], "answer": "b" },
    { "id": "explain-requests", "kind": "explain", "scene": "sendBoth", "worked": true },   // worked: folded in the expert form (§2)
    …
  ],
  "check": [ { "id": "c1", "options": ["a","b","c","d"], "answer": "c" }, … ],
  "drill": ["d1", "d2", "d3"],
  "sources": [ { "id": "rfc9110-9.2.1", "url": "https://www.rfc-editor.org/rfc/rfc9110#section-9.2.1" } ],
  "glossary": ["safe-method", "idempotent", "prg"],
  "misconceptions": {                // wrong option → what it reveals (FEATURES.md, B5)
    "predict-1.a": "refresh-repeats-get-with-warning",
    "predict-2.a": "get-may-change-data"
  },
  "params": {                         // seeded variants (VALUE.md V2): each learner gets values from these ranges
    "price": { "int": [99, 999] },
    "item": { "oneOf": ["book", "pen", "lamp"] }
  },
  "knobs": [                          // what-if knobs (FEATURES.md, B3)
    { "id": "networkDrop", "type": "toggle" },
    { "id": "idempotencyKey", "type": "toggle" }
  ],
  "deeper": {                         // "Go deeper" (UNIVERSITY.md §2): its text is the "deeper model" block
    "sources": ["rfc9110-9.2.2"],     // the primary sources to read, from "sources"
    "problems": [                     // two to four, routine to hard
      { "id": "p1", "level": "routine", "check": { "type": "choice", "options": ["a", "b"], "answer": "b" },
        "examples": { "pass": ["b"], "fail": ["a"] } },          // the checker runs the check on these
      { "id": "p2", "level": "harder", "check": { "type": "run", "engine": "sandbox", "export": "oneOrderPerKey" },
        "examples": { "pass": ["…"], "fail": ["…"] } },          // a function deeper.ts exports
      { "id": "p3", "level": "hard" }  // no check: the "deeper p3.model" block is the model answer
    ]
  }
}
```

A check is `value` (a number within `tolerance`, or text, case and outer
spaces ignored), `choice`, or `run` (a function of the lesson's `deeper.ts`,
given the answer and the engines, that runs them and says whether the answer
holds). The page, the checker and the server decide through one function
(`client/src/engineering/lesson/deeper.ts`). Answers are practice: recorded,
never counted as proof (`CONTRACTS.md` C7). The pilot's layer is the example
(`lessons/02-http/01-refresh-warning.md`, "Go deeper").

The schema (`scripts/engineering/lesson.schema.json`) allows exactly these
fields. Step kinds: `question`, `explore`, `predict`, `explain`, `indepth`,
`break`, `be-the-system`, `ai-check`, `mistakes`, `check`, `drill`,
`sources`. A prediction needs its `scene` and its `answer` (an option, or a
value when it has no options). An AI check needs `options` (the places in the
AI's answer where the mistake could be, each named in the text) and the
`answer` (the place that holds the real mistake); its `scene`, when given,
runs the AI's code so the engine proves the mistake.

### `scenes.ts`

Each scene is an export whose object (or the first argument of the call that
makes it) lists, as plain strings, the **views** it shows and the **parts**
of its picture that code lines can be linked to:

```ts
export const sendBoth = scene({ views: ['browser', 'wire', 'server'], parts: ['postArrow', 'body', 'ordersStore', 'thanksReply'], … })
```

The checker reads these two lists without running the file; everything else
in a scene belongs to the player (P08): `actions` (the Browser model's
steps), `at` (the step a prediction asks about), `host`, `play: 'server'`
for "Be the system", and `entry`, the code file the scene's app starts
from (default the first of `code`), so a fixed version of the server is its
own file and two scenes show two worlds.

### The language file (`en.md`)

Plain Markdown, split into blocks by **block markers**. Every marker's id
must exist in `lesson.json` (or the shared glossary), and every language file
has exactly the same markers:

```md
@@ question
Text…

@@ predict-1
Which refresh makes the browser ask first?

@@ predict-1.a
Both of them.
@@ predict-1.a.why
Why this is wrong…

@@ line server.js:4
What line 4 does, and why.

@@ label scene.refreshBoth.warning
Resend?
```

Block kinds:

- `title`: the lesson's title, one line: the question it answers, as
  `CURRICULUM.md` names it ("Why does refreshing a payment page warn you?");
- every id in `lesson.json`: its steps (including `ai-check`, `mistakes`,
  `check`, `drill`, `sources`), its check questions (`c1`…), and for each
  question, prediction or AI check `<id>.<option>` and `<id>.<option>.why`;
- `ai-check.answer` and `ai-check.prompt` (for the step with kind
  `ai-check`, named by its id);
- `line <file>:<n>`: one line of a code file;
- `file <name>`: the purpose of a support file, in one line;
- `label <key>`: words shown inside a view;
- `indepth <id>`: a folded "In depth" section (the marker of a step with
  kind `indepth`; more may be added freely);
- `drill <id>` and `drill <id>.model`;
- `source <id>`: the citation text;
- `deeper model` (the formal model), `deeper <problem>` (each Go deeper
  problem), `deeper <problem>.model` (its model answer: required when nothing
  checks it automatically) and `deeper <problem>.<option>` (a choice);
- in a lab's `en.md`: `task` and `test <id>` (one line per visible and
  hidden test).

## 4. Writing rules (all languages)

- Address the learner as "you". Present tense. Active voice.
- Define a term before using it; link it to the glossary the first time.
- Numbers come from the views or the sources, never invented. Timings shown
  as examples say they are examples.
- Cite at the point of use: "(RFC 9110, §9.2.2)". The checker (§6 rule 6)
  reads two forms: a document and a section in parentheses, "(RFC 9110,
  §9.2.2)", which must match a `source` block naming that document and
  section; or, for a source without sections, an identifier its `source`
  block contains, in parentheses ("(draft-ietf-httpapi-idempotency-key-header)").
- Quote a standard's exact words where the wording matters (a definition),
  in quotation marks, with its section (allowed with attribution, `RISKS.md`
  R19); explain everything else in our own words.
- Code in lessons is ours and short; every line has a `line` block. The one
  exception is the AI check, which shows an AI model's code unchanged and
  labelled.
- The site's interface style applies: sentence case, no tracked capitals.

## 5. Translation (built in from the first lesson)

Everything a learner reads is in language files. **Nothing a learner reads is
written in code, scenes or engines.**

- **Lesson text:** one file per language per lesson (`en.md`, later `hi.md`,
  `ta.md` and so on), with the same block markers. A block missing in a
  language falls back to English, block by block, and the page says so.
- **Interface words** (buttons, view labels shared by many lessons, the lesson
  player): `client/src/engineering/i18n/<lang>.json`, as ICU messages, read
  through one function, `t(id, values)`, backed by **intl-messageformat**
  (FormatJS; BSD-3-Clause; pinned). ICU is the format professional
  translation tools read.
- **Numbers, times and sizes** use the browser's `Intl` formatters (no
  hand-made formatting).
- **Code comments** in lesson code are written as `// @msg comment.order-id`
  and shown in the learner's language; the code itself stays as written.
- **Layout** uses CSS logical properties (`margin-inline-start`, not
  `margin-left`), so right-to-left scripts work later without changes.
- **Views** take label ids, and size boxes from the translated text (Motion
  measures text), so longer words in other languages don't overflow.
- **"Ask about this"** answers in the learner's chosen language (Guru already
  does English, Hindi and Hinglish).
- The language list: `content/engineering/languages.json` (English to start).
- **Working with translators:** `scripts/engineering/i18n-xliff.mjs` exports
  every block of a lesson (and the interface words) to XLIFF 2.0 with the
  English source, its block id and a note on where it appears, and imports
  the translated file back into `<lang>.md`, checking that every block and
  every message placeholder survived. Professional translation tools,
  including Weblate, read XLIFF 2.0.

## 6. The checker: `npm run engineering:check`

Fails the build when any of these is false:

1. `lesson.json` matches its schema; ids are unique; every step kind is
   known; every `scene` exists in `scenes.ts`.
2. Every language file has exactly the block markers of `lesson.json` (and
   English has all of them).
3. Every non-blank line of every `code` file has a `line` block in English,
   unless the same line appears in an earlier code file of the lesson and is
   already explained there (the checker matches the text). Every `support`
   file has a `file <name>` block: one line saying what it is for.
4. Every prediction and check option has a `.why` block.
5. Every drill question has a model answer.
6. Every source id is cited at least once and has a URL; every citation in
   the text points at a listed source.
7. Every glossary term used exists in `content/engineering/glossary/<lang>.json`.
8. No view, scene or engine file contains learner-facing literal text (a lint
   rule: string literals in `views/`, `engines/` and `scenes.ts` that reach
   the screen must be message ids).
9. Originality: the English text shares no run of 12 or more words with the
   cited sources' text, which the checker fetches into a local, git-ignored
   cache (`.cache/engineering-sources/`) for this check only.
10. Every wrong prediction option names the misconception it reveals (for the
   misconception map), and every misconception id exists in
   `content/engineering/misconceptions/en.json` (each with a one-line
   statement of the wrong idea, translated like the glossary).
11. No pre-rendered media in `content/engineering/` (video, GIF, Lottie,
   animated SVG): every picture is computed live (`PRESENTATION.md` §1).
12. Picture first (`VISUALS.md` §7): every step names a scene with at least
   one view; no step's highlighted code slice is longer than 12 lines (6 in
   Module 15), though the whole file stays in the Code pane;
   every code line shown is linked to the part of the picture it changes
   (the step's `slice.links`, each naming one of its scene's `parts`). The
   check, drill and sources steps are assessment and reference, not taught on
   the stage, so they are the only kinds without a scene.
13. University bar (`UNIVERSITY.md` §2): every lesson has a `deeper` part
   with its formal model, at least one primary source and two to four
   problems, each with an automatic check or a model answer, and every
   automatic check passes its `pass` examples and fails its `fail` examples;
   every module with lessons has a lab (`lab/lab.json`, its starter files,
   its text, `visible.ts` exporting each visible test, and its hidden tests
   in `src/engineering/labs/<module>.js`, never under `client/` or
   `content/`).
14. Coverage (`UNIVERSITY.md` §3): every unit in
   `content/engineering/coverage.json` names the lessons that teach it or a
   reason it is out of scope, and every lesson it names exists.
15. Placement (`PEDAGOGY.md` §4, `CONTRACTS.md` C6): every module with
   lessons has a placement check (`<module>/placement/placement.json`,
   3–12 questions, each answer one of its options) whose language files have
   the `placement` block, each question, and each option with its why.

16. Seeded variants (`VALUE.md` V2, `CONTRACTS.md` C6): a check answer of
   `"variant"` has its function in the lesson's `variants.ts`; 100 seeds
   each give a solvable variant (every such question has exactly one right
   option, worked out by the engines, and no two options of a question read
   the same once the values are in); the same seed gives the same variant;
   and every `{name}` the check's text uses is a value the variant has. The
   tests draw 1,000 seeds (`tests/engineering-variants.test.js`).

Rules 1–12 are enforced from P02 on; rules 13 and 14 since P46, which added
the `deeper` part, the module `lab` and `coverage.json` to the format; rule
15 since P08, which added the placement check; rule 16 since P33, which
added seeded variants.

Problems in the shared files (`languages.json`, `rules.json`, the glossary,
misconceptions, `superseded.json`) and in the interface words (every message
valid ICU, every rule and event kind with its message, `pseudo.json` up to
date) are reported too, with the source rules of `CONTRACTS.md` C1
(`scripts/engineering/lint.mjs`). Rule 9 fetches each source once into
`.cache/engineering-sources/` (git-ignored); a source that cannot be read
fails the check rather than passing silently.

## 7. The authoring workflow (how each lesson is made)

1. **Outline**: the module's outline file (`docs/engineering/modules/<n>.md`)
   fixes the lesson's sections, predictions, break-it step, AI check and drill
   questions. Approved before writing.
2. **Draft**: an agent writes `lesson.json`, `en.md`, the code and the scenes
   from the outline, this file and the pilot.
3. **Machine gates**: `engineering:check`, the engine tests, the Playwright
   run. Nothing goes to people until these pass.
4. **Completeness and correctness review**: a reviewer from a different model
   family, against §1 and the sources, listing every gap; the draft is fixed
   until the list is empty. **Reviewers are calibrated** (`PREMORTEM.md`
   F2): before reviewing, each reviews a copy of the approved pilot with
   planted defects (a wrong fact, a missing step, a misleading option, an
   unexplained line) and must find them all, again every ten reviews with
   new plants. A reviewer who misses a plant doesn't review until they pass.
5. **Human expert review, per module**: before a module is published, a
   working engineer or teacher the owner trusts reads the whole module (its
   outline, lessons, checks and detective case) against §1 and the sources,
   and lists anything wrong or unclear; everything on the list is fixed or
   answered. AI drafts and AI reviewers are never the last word on facts.
   If no expert is available yet, the module may be published, marked
   "expert review pending" on its page, and reviewed before the next
   release.
6. **Owner spot-check**: the owner tries any lesson they choose; their notes
   change this file when they change the bar.
7. **Publish**, with `verified` set to the day the facts were checked. Until
   then the lesson carries `"draft": true` in `lesson.json`: staff open it at
   its address (with a "Draft" note) to try it on the site, a phone and the
   desktop app, while everyone else gets "coming soon", the lesson API
   answers 404, and the course list, search and the Courses map leave it
   out. Publishing removes the field.

## 8. The quality gates (a lesson is published only when all pass)

- [ ] `engineering:check` passes.
- [ ] Every engine test for its engines passes.
- [ ] **Completeness review**: a second reviewer (a different model family,
      as Hive's rule says, or the owner) ticks the list in §1 against the
      text: every step of the mechanism, every term, the why, edge cases,
      mistakes, trade-offs, sources, drill.
- [ ] **Correctness review**: every technical claim checked against its
      source.
- [ ] The Playwright lesson test (`scripts/engineering/e2e/`) plays the lesson
      start to finish: every step, every prediction, the check, the drill,
      in light, dark, at 360 px and with reduced motion; 0 console errors;
      0 axe violations.
- [ ] Every view passes `VISUALS.md` §6: geometry, mid-transition and
      stability tests, approved screenshots, smoothness on the phone profile.
- [ ] **University bar** (`UNIVERSITY.md`): the "Go deeper" layer is as
      deep as the module's benchmark course takes the topic (the reviewer
      checks it against that course's topic list), and its problems pass
      their checks.
- [ ] **Diagram review** (`VISUALS.md` §7.5): every new diagram scored 4 or
      more on correct, clear, beautiful, accessible and alive; the lesson
      opens with its showcase (§7.6).
- [ ] **Picture first** (`VISUALS.md` §7): the lesson can be followed from
      its pictures alone with the Code pane closed; every part is drawn
      with its designed illustration, never a plain box.
- [ ] Every view's step list reads the whole lesson's events in order, and
      the phone layout works at 360 px without sideways scrolling.
- [ ] Speed: views pause off screen; the lesson's first view is interactive
      within 2 seconds on a mid-range phone profile; heavy engines load only
      when the lesson opens.
- [ ] "Ask about this" tests: questions about each step get answers that
      mention what is on screen and never reveal a check answer.
- [ ] The owner has tried the pilot lesson and approved the bar (once).
