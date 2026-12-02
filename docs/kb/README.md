# The NexoraGuru knowledge base

One store of everything we teach, subject by subject, from which every course
is a view: the **complete course** a university branch needs, and the **GATE
course**, which is exactly the official GATE syllabus. Nothing is written
twice. Every concept links to the past GATE questions that test it.

This replaces the old way of building a subject (digesting scanned
handwritten notes into lessons by hand, 7–8 days a subject) with a pipeline
that writes from open sources and our question bank, checks itself, and runs
on Hive overnight.

## The four layers

| Layer | Where | What it holds | State |
|---|---|---|---|
| 1. Syllabus | `content/syllabus/<exam>.json` | The official syllabus, one item per topic it lists, with its source URL | GATE CS and DA 2026 |
| 2. Concept graph | `content/nexus/<subject>.json` | Subject → chapters (zones) → concepts (nodes), prerequisites across subjects, PYQ pools | 65 subjects, ~1,390 concepts |
| 3. Lessons | the GATE notes format (`content/gate-notes/`, `docs/gate/notes-pipeline/`) | One lesson per concept: intuition, definitions, proofs, worked examples, animations, traps, GATE radar, practice | Digital Logic (complete), DSA course |
| 4. Questions | `src/gate/questions.json` + solutions | 3,987 PYQs with worked solutions, official keys where published | Checked: display, keys vs official 2026 keys |

### 1. Syllabus: what "GATE" means

GATE is defined by the official syllabus, not by judgement. Each section of
`content/syllabus/gate-cs.json` lists the Nexus subjects that teach it, and
each item has an id (`os.ipc`). A concept that teaches an item says so:

```json
{ "id": "ipc", "name": "Inter-process communication", "syllabus": ["gate-cs:os.ipc"], … }
```

A subject whose concepts have been classified sets `"gate": { …, "syllabus": "gate-cs" }`.
Then:

- concepts **with** `syllabus` are the GATE course; concepts **without** it are
  the rest of the complete course (marked "Beyond GATE");
- `npm run nexus:check` and `tests/syllabus.test.js` fail if any item of a
  classified section has no concept teaching it. (Classifying Operating
  Systems found that inter-process communication, on the syllabus, had no
  concept at all.)

The subject page (`/learn/<subject>`) shows **GATE syllabus · Complete
course**; links from the GATE section open the GATE view (`?scope=gate`).

When a new syllabus is published, add `content/syllabus/<exam>.json` (same
shape) and re-run the check: the gaps it lists are the new topics.

### 2. Concept graph: the hierarchy

Subject → chapter → concept, as in `content/nexus/README.md`. Rules that
matter for the knowledge base:

- A concept is the unit of teaching and of mastery. 12–40 per subject.
- `requires` links prerequisites, across subjects too (`coa:io-interrupts`).
- `pyqTopics`/`pyqTags`/`pyqs` define its question pool. Beyond-GATE concepts
  have no GATE pool.
- `resources` name the open sources a lesson may draw on (below).

### 3. Lessons: one format, the Digital Logic bar

Lessons use the GATE notes format (one Markdown file per lesson with
blocks; `docs/gate/notes-pipeline/`). Digital Logic is the bar: every
example is checked by a program, every PYQ in scope is mapped to the block
that teaches it, independent reviewers sign off.

For the two views, a lesson is written **once**. Material beyond the
syllabus inside a GATE lesson goes in a block marked `scope="beyond"` (shown
in the complete course, folded in the GATE view). A concept beyond GATE is a
whole lesson in the complete course only.

### 4. Questions

Every lesson's "GATE radar" and practice come from the bank; the notes build
fails while PYQs in a lesson's scope are unmapped. Official answer keys are
stored as data (`src/gate/official-keys/`) and checked against the bank
(`node scripts/gate/official-keys.mjs check`).

## Where the content comes from

Lessons are written in our own words. They may draw on:

| Source | Licence | Use |
|---|---|---|
| Our question bank and verified solutions | ours | worked examples, traps (4,260 recorded pitfalls), shortcuts (1,103), GATE radar |
| Open textbooks: Erickson, *Algorithms* | CC BY 4.0 | facts, structure, examples (with credit) |
| Hailperin, *Operating Systems and Middleware*; Levin, *Discrete Mathematics: An Open Introduction*; Lehman–Leighton–Meyer, *Mathematics for Computer Science*; Hefferon, *Linear Algebra* | CC BY-SA | the same; a lesson adapted from them is shared under CC BY-SA |
| Free-to-read books (OSTEP, …) and lecture videos (NPTEL, CC BY-NC-SA) | not reusable as text | read to check facts; link or embed (YouTube) with timestamps; never copy |
| Third-party handwritten notes (private Materials repo) | not ours | **not used** in new subjects |

Check each book's licence page before use; record it in the lesson's
`sources`.

## The pipeline (per concept, on Hive)

1. **Spec**: the concept node, its syllabus items, prerequisites, its PYQ
   pool with solutions, and the sources above.
2. **Write**: a writer agent produces the lesson in the notes format.
3. **Check** (automatic, must pass): `npm run notes:check`, the display audit
   (`scripts/gate/audit-render.mjs` rules), every PYQ in the pool mapped, every
   numeric example re-computed by a check script, prerequisites linked.
4. **Review**: a reviewer from a different model family reads it as an
   examiner (errors, misleading statements, missing steps); findings fixed
   and re-checked.
5. **Owner check**: a sample of lessons per chapter; anything flagged goes
   back to step 2.
6. **Publish**: `status: published`.

A subject of ~35 concepts is a few nights of agent time; the owner's part is
the sample check, not writing.

## Status and next steps

| Step | State |
|---|---|
| Official syllabi as data (GATE CS, DA 2026) | done |
| Two views on the subject page | done |
| Operating Systems classified (29 GATE + 7 beyond) | done |
| Classify the other 19 sections | next: one subject per change, the check lists gaps |
| `scope="beyond"` blocks in the notes reader | next |
| Lessons for subjects without notes, through the pipeline | next: Operating Systems first, as the pilot |
