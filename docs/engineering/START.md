# Nexora Engineering — how to start

One page for the owner: what happens first, what only you can do, and the
exact words to give a session or Hive.

## 1. Before anything is built

1. **Get the plan onto `main`.** The plan's pull request (from the branch
   `claude/engineering-blueprint-1796704550`) changes only documents:
   `docs/engineering/`, `scripts/engineering/check-plan.mjs` and the
   pointer in `AGENTS.md`. Other sessions and Hive read files from `main`,
   so merge it when CI is green. Nothing is built until a phase starts.
2. **Answer the decisions you care about** (`BLUEPRINT.md` §6). You don't
   have to: every decision has a default, and work never waits for an
   answer.

## 2. The first three phases (they run at the same time)

| Phase | What it does | Who should do it | Needs you for |
|---|---|---|---|
| P00 Evidence | Measures every open risk with real numbers (phone speed, the code editor on phones, Caddy's add-on, college networks, licences) | A Claude session | Testing one page on your own phone; a few server steps written click by click (S11) |
| P01 Motion readiness | Makes the animation library ready (labels that wrap, new tests) without making any existing animation worse | A Claude session (signature UI) | Looking at `/motion-lab` before and after |
| P28 Design prototype | Talks to 15 students, then designs every screen phone-first in light and dark | A Claude session (signature UI) | Introducing a few students; approving the designs on your phone |

## 3. What to say to start a phase

To a new Claude Code session (or as a Hive task), copy this, changing only
the phase id:

> Read `docs/engineering/README.md`, `docs/engineering/phases/README.md` and
> `docs/engineering/phases/P00-evidence.md`. First check the open pull
> requests: if one already has this phase's title, stop and tell me. Otherwise
> open a draft pull request at once that marks the phase in progress, then do
> phase P00 exactly as its file says.
> Follow `AGENTS.md`. Don't merge; tell me when it's ready for review.

After P00, P01 and P28 are done, the next is P02 (Foundations), then up to
six phases in parallel (`phases/README.md`).

## 4. When you will be asked for something

- **Approvals only you can give:** the design prototype (P28), the pilot
  lesson's bar (P12), the hub (P30), and each release before it is announced.
- **One-time server and account steps**, each written click by click when
  its phase reaches it: the Caddy rebuild and Cloudflare token (P29), the
  Cloudflare Pages project (P39), the `lab` DNS record and GitHub Pages (P13).
- **A phase that runs past 1.5× its size estimate** stops and asks you: cut,
  split or continue (`PREMORTEM.md` F1).

Everything else proceeds by the plan.

## 5. How you'll know it's working

- The status table in `phases/README.md` shows each phase's state and pull
  request.
- `node scripts/engineering/check-plan.mjs` stays green (CI runs it from P02
  on).
- Release 1 (`RELEASES.md`) is the first thing learners see: the hub's live
  panel, the first lessons and interview practice.
