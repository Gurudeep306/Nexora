# Nexora Engineering — how it is presented on the site

This is meant to be the best part of NexoraGuru and the part that draws
people in. This file decides where it lives, what a visitor sees first, what
each page is for, and how we make sure the interface is outstanding before
it is built. The screens' details are in `UX.md`; the visual rules in
`VISUALS.md`.

## 1. The rule that makes it different: everything is alive

**No video, no recorded animation, no fixed picture anywhere in the course.**
Every picture is computed, at that moment, from something running: the
learner's own connection, a real server they can change, a real database,
their own code. If the learner changes something, the picture changes.

- Pre-rendered media (video, GIF, Lottie, animated SVG files) is not allowed
  in `content/engineering/`; the checker fails if any appears
  (`LESSON-SPEC.md` §6, rule 11).
- Where a layer can't run live in a browser, we first look for a live way
  (the learner's own connection, measured by the lab: `FEATURES.md` B13). Only
  what truly can't be done live (the raw bytes of a packet capture) uses a
  recording of real traffic. Even then, it is replayed by our engine, can be
  explored step by step, and is labelled "Recorded".
- The only still images are the screenshots of the real product used on the
  landing page, where the owner's rule is that nothing moves (`AGENTS.md`).

## 2. Where it lives

| Place | What the visitor finds |
|---|---|
| **`/engineering`**, the hub (its own top-level destination) | The front door: section 3 |
| **Courses** | "Software engineering" as a subject, opening the same hub, so it is also found where every subject is |
| **The main navigation and the Dock** | An "Engineering" item; for new members a default Dock pin (owner's decision, `BLUEPRINT.md` §6) |
| **Explore** | Every lesson, lab and tool, one line each |
| **Search and the ⌘K palette** | Every lesson by its question ("why does refresh warn") |
| **The landing page** | One section with still screenshots of the real hub and a lesson (light and dark, captured by `scripts/landing/capture.cjs`), and a button: "Try a live lesson" |
| **The desktop app** | The same, working offline after first use (except live and AI parts) |

## 3. The hub, `/engineering`: the first ten seconds

The first thing a visitor sees is **their own request, right now**:

```
┌──────────────────────────────────────────────────────────────────────────┐
│  Nexora Engineering                                                       │
│  How software really works, shown live on your own connection.            │
│                                                                           │
│  ┌──── Your visit to this page, just now ─────────────────────────────┐   │
│  │ you ──DNS 18 ms──► resolver ──TLS 1.3, 42 ms──► server ──HTTP/2──►  │   │
│  │ ┌ every hop is real, measured from your browser and our lab ┐       │   │
│  │ │ select any hop to see what happened there and why          │       │   │
│  │ └────────────────────────────────────────────────────────────┘       │   │
│  │                                   [ Follow your request → ]  (primary)│   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                                                           │
│  The path  ● Network ● HTTP ● APIs ● Server ● Security ● Data ● Scale …    │
│  (the modules as stations on one request's journey; your progress lit)     │
│                                                                           │
│  Continue: 02-03 PUT, PATCH or POST?        Interview practice · Build     │
└──────────────────────────────────────────────────────────────────────────┘
```

- **The live panel** uses the learner's own data: the real timings of this
  page's request from the browser's Resource Timing API, the TLS version and
  HTTP version actually negotiated, and their browser's real TLS hello as the
  lab received it (`FEATURES.md` B13). It is personal, true, and different for
  every visitor, so it can never feel like a demo video.
- **"Follow your request"** (the one primary button) starts lesson 00-01 with
  that same request.
- **The path** is the course's map drawn as the journey of one request
  (browser → network → HTTP → APIs → server → security → data → scale →
  shipping → devices → design → AI → code → build), each module a station.
  Selecting a station opens its module. It is navigation and the course's main
  idea at once.
- Below the path: **Continue** (where the learner left off), **Interview
  practice** (every drill, by topic), **Build** (Module 14), and **Labs** (the
  tools on their own: X-ray your code, the chaos lab, the Project map, the AI
  workbench).
- On a phone the live panel becomes a vertical list of hops, and the path a
  vertical line of stations.

## 4. Try before signing up

Evidence: Duolingo reported about 20% more daily active users after moving
sign-up to after the first lesson (`RISKS.md` R26 sources). So:

- The hub and lesson 00-01 (and the live connection lab) can be used
  **without an account**. Progress is kept in the browser and joined to the
  account when the visitor signs up.
- After the first lesson's check, one calm prompt: "Keep your progress: sign
  in".
- This needs these paths to pass the site's private mode, as `/reset/<token>`
  and `/pad/<token>` do. **The owner decides** (`BLUEPRINT.md` §6). If private
  mode must stay strict, the hub shows the landing-style still screenshots to
  visitors instead.

## 5. Every page and what it is for

| Page | Purpose | One primary action |
|---|---|---|
| Hub `/engineering` | Show what this is, with the learner's own request; the path; continue | Follow your request (new) or Continue (returning) |
| Module `/engineering/m/<nn>` (also `/courses/engineering/...`) | The module's purpose, placement check, lessons with their state, module check, detective case, build task | Start (or "Check what I know") |
| Lesson `/courses/engineering/<id>-<slug>` | The lesson (`UX.md` §1–2) | Next step |
| Interview practice `/engineering/interview` | Every drill by topic and by company style, with spaced repeats of the ones answered weakly | Practise |
| Labs `/engineering/labs/<lab>` | The tools on their own, for the learner's own code and designs | Run |
| Build `/engineering/build` | Module 14: the learner's own product, step by step (`FEATURES.md` Part E) | Continue building |
| Proof `/u/<username>/engineering` | What the learner explained, predicted, fixed and built | Share |

## 6. Making the interface outstanding (and proving it)

The owner's bar is that this looks better than anything else on the site and
better than any comparable product. That is checked, not hoped for:

1. **Research and real components first** (`AGENTS.md`): every page starts
   from researched, published sources (shadcn/ui blocks, coss ui, Radix, Magic
   UI, React Flow) adapted to the site's tokens, solid boxes and box material;
   each pull request names its sources.
2. **A design prototype before code** (phase P28): high-fidelity, clickable
   prototypes of the hub, a module page, a lesson with its stage and panels,
   and the phone versions, in light and dark, built with the site's own kit
   and fake data. **The owner approves them** before P06 and P08 build the
   real thing.
3. **Measured against the site's bar**: `docs/ui/benchmark.md` and its gates,
   plus `VISUALS.md` §6 for every view.
4. **Usability check with real students**: five people who have never seen it
   try the hub and the first lesson while thinking aloud; every place they
   hesitate is written down and fixed before the module is published (free:
   classmates and friends). Repeated for each new kind of page.
5. **Feel**: instant feedback on every press (within 100 ms), skeletons
   instead of spinners, smooth page changes with the browser's View
   Transitions where supported, reduced motion respected.
6. **Calm, as the site is**: one primary action per screen, colour only for
   meaning, solid boxes, no glow, no gradient text, nothing that moves without
   a reason.

## 7. Being part of the site

- Lessons and labs earn the site's XP and keep streaks, like other learning
  on NexoraGuru; no separate point system.
- Misconception review appears in the site's review queue.
- Interview practice links to GATE and DSA where a question touches them.
- Messages and Live: share a lesson's exact state as a link ("look at this
  step"), or study it together in a Live room (phase P27).
