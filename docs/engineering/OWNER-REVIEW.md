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
| 2026-12-16 | A | Lesson 00-00 "What are a client, a server, a request and a database, in plain words?" (https://nexoraguru.in/engineering/00-00-words), out of draft | The five words on the shop; the typo that gives a 500. Changed after review: a browser may keep its connection open or reuse a saved copy; some apps use a hosted database directly; "stateless" is named |
| 2026-12-16 | A | Lesson 02-03 "PUT, PATCH or POST?" (https://nexoraguru.in/engineering/02-03-put-patch-post) | The incident (a PUT with only the pin code wipes the address); each method sent twice after a lost answer; the "add ₹50" PATCH; the AI check (a free model's merging PUT keeps the old landmark) |
| 2026-12-16 | A | Lesson 02-02 "What is actually inside a request and a response?" ([#406](https://github.com/Gurudeep306/Nexora/pull/406), https://nexoraguru.in/engineering/02-02-inside-a-request) | Try "Send your own" under the stage (delete Host, type `get`, change the version); the Hindi Content-Length prediction; the AI check (a free model's real answer, Content-Length 31 for 78 bytes) |

## Notes (overruns, reverts, reviews run without a second model)

| Date | Lane | Note |
|---|---|---|
| 2026-12-16 | A | 00-00 and 02-03: second reviews by another model family (Qwen, Groq free tier), each finding checked against the RFCs first. 02-03: "safe" defined at first use, `If-Match` named, one phrase softened, the merge patch's media type named. 00-00: "does not stay connected" corrected (HTTP/1.1 keeps connections open), caching and directly used database services mentioned, 500 described as an unexpected problem (RFC 9110 §15.6.1), "stateless" named. Not applied: claims the RFCs contradict. |
| 2026-12-16 | A | P12 is marked done while 00-01 waits for lane B (ask 4, `RISKS.md` R52): P29 records a visit, but no view or lesson scene draws it yet. Lane A goes on to P42 and returns to 00-01 when the ask is done. |
| 2026-12-16 | A | 02-02: the second-reviewer review (`LESSON-SPEC.md` §8) ran without a second model (none reachable from the agent's session). The agent checked every claim against RFC 9110, 9112 and 9113 itself; one sentence changed (408 is the shop's answer; §6.3 itself only says to treat the message as incomplete and close the connection). Worth a look when you try the lesson. |
