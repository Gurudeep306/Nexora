# Nexora Engineering — the pre-mortem

**"It is December 2028. Nexora Engineering failed. Why?"**

A pre-mortem imagines the project has already failed and works backwards to
the causes; research on "prospective hindsight" (Mitchell, Russo and
Pennington, 1989, popularised by Gary Klein) found it raises the number of
reasons people identify by about 30%. Each story below is a way this could
fail, followed by what the plan now does about it. Run this again before
every release.

## F1. It never shipped

*The engines and tools took a year; Release 1 kept slipping; the owner's
attention went to other parts of the site; nothing reached a learner.*

- Release 1 is defined with **must, should and could** parts and a **cut
  list** (`RELEASES.md`): when a phase runs over, the "could" parts are cut,
  never the quality bar.
- Every Release 1 phase has a **size** (S, M, L) in `phases/README.md`; a
  phase that runs 50% past its size stops and asks the owner: cut, split or
  continue.
- Hive builds most phases (`BUILD-PLAN.md`), so progress doesn't depend on
  the owner's free hours; the owner's own time goes to the few approvals that
  only they can give.

## F2. The lessons were mediocre

*AI drafted them; reviewers passed them without really checking; learners
found them no better than a blog post.*

- **Calibrated reviewers** (`LESSON-SPEC.md` §7): before reviewing, every
  reviewer (human or model) reviews a copy of the approved pilot with planted
  defects (a wrong fact, a missing step of the mechanism, a misleading
  option, an unexplained line) and must find them all; this repeats every
  ten reviews with new plants.
- **Learners decide, too:** a lesson whose predictions most learners still
  get wrong after the explanation, or whose "Report a mistake" count is high,
  is automatically flagged for a rewrite (`PEDAGOGY.md` §7).

## F3. Nobody came

*Release 1 launched to silence; the few visitors bounced from a page they
didn't understand.*

- **Ask students before building:** during the design prototype (P28), talk
  to at least 15 students (final year, freshers, and working juniors)
  about what they struggle with in interviews and jobs, and show them the
  prototype hub; write what they said into `IDEAS.md` and change the plan if
  they point elsewhere.
- Discovery, share links, embeds and launch moments (`PRESENTATION.md` §7).
- The hub's first ten seconds show the visitor's own request
  (`PRESENTATION.md` §3), and the usability check fixes every hesitation.

## F4. It didn't work on phones

*Most visitors came on phones; the stage, panels and code were built for a
laptop and squeezed onto a phone.*

- **Phone first:** most of the site's Indian traffic is on phones, so the
  design prototype (P28) designs every screen for the phone **first**, then
  the laptop; the owner reviews on a phone first.
- Phone layouts are part of every view's definition of done
  (`ENGINES.md` §10), and speed budgets come from a phone profile (`UX.md`
  §7).

## F5. The plan and the code drifted apart

*Sessions changed code without changing the plan; the plan described
features that worked differently; new sessions got confused.*

- The checker (`check-plan.mjs`) also verifies that every phase marked
  **done** in the status table has the files its phase file lists, so a done
  phase can't silently lack its work.
- Rule: a pull request that changes behaviour updates the plan file that
  describes it (`BUILD-PLAN.md`).

## F6. It broke under its own success

*A launch post went viral; the small server fell over; the free AI limits ran
out in an hour.*

- Large files on our Cloudflare Pages host, the lab in its own limited
  process, load tests and a rehearsed launch (`RISKS.md` R36, phase P39);
  every AI feature degrades gracefully (`REVIEW-PERSPECTIVES.md` §13).

## F7. Someone bigger copied it

*A large company built a similar course with more money.*

- What is hard to copy: engines tested against real systems, the
  deterministic replays and proofs, the standard of explanation, and the
  learners' own work on the platform. Speed matters too: Release 1 first.
  Open-sourcing the engines (`PRESENTATION.md` §7) can turn copying into
  contribution.

## F8. Decisions waited forever

*Eleven owner decisions stayed open; work stalled waiting for answers.*

- Every decision has a default that applies until the owner answers
  (`BLUEPRINT.md` §6); a phase never waits on a decision that has a default.
  Only the actions only the owner can take (DNS, Cloudflare, approvals) can
  block, and each is written click by click.

## Sources

- Pre-mortem and prospective hindsight: https://www.wikipedia.org/wiki/Premortem,
  https://resources.rework.com/libraries/project-management/pre-mortem
- D. J. Mitchell, J. E. Russo, N. Pennington, "Back to the future: Temporal
  perspective in the explanation of events", *Journal of Behavioral Decision
  Making* 2, 1989, pp. 25–38.
