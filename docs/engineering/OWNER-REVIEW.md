# Nexora Engineering — for the owner to review

Agents working under `HANDOFF.md` never stop to ask the owner. Anything that needs the owner is written here
instead, newest first, and work continues. The owner reviews in batches; requested changes go back to the
right lane as new work.

## Waiting for you (steps only you can do)

Each step is written click by click by the agent that needs it.

| Date | Lane | Phase | What you need to do | Why it matters |
|---|---|---|---|---|

## Shipped for review after the fact

Lessons, outlines, designs and views shipped under `HANDOFF.md` §1.2.

| Date | Lane | What (with link) | What to look at |
|---|---|---|---|
| 2026-12-16 | A | Lesson 02-03 "PUT, PATCH or POST?" (https://nexoraguru.in/engineering/02-03-put-patch-post) | The incident (a PUT with only the pin code wipes the address); each method sent twice after a lost answer; the "add ₹50" PATCH; the AI check (a free model's merging PUT keeps the old landmark) |
| 2026-12-16 | A | Lesson 02-02 "What is actually inside a request and a response?" ([#406](https://github.com/Gurudeep306/Nexora/pull/406), https://nexoraguru.in/engineering/02-02-inside-a-request) | Try "Send your own" under the stage (delete Host, type `get`, change the version); the Hindi Content-Length prediction; the AI check (a free model's real answer, Content-Length 31 for 78 bytes) |

## Notes (overruns, reverts, reviews run without a second model)

| Date | Lane | Note |
|---|---|---|
| 2026-12-16 | A | 02-02: the second-reviewer review (`LESSON-SPEC.md` §8) ran without a second model (none reachable from the agent's session). The agent checked every claim against RFC 9110, 9112 and 9113 itself; one sentence changed (408 is the shop's answer; §6.3 itself only says to treat the message as incomplete and close the connection). Worth a look when you try the lesson. |
