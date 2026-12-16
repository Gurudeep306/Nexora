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
| 2026-12-16 | A | Lesson 02-02 "What is actually inside a request and a response?" ([#406](https://github.com/Gurudeep306/Nexora/pull/406), https://nexoraguru.in/engineering/02-02-inside-a-request) | Try "Send your own" under the stage (delete Host, type `get`, change the version); the Hindi Content-Length prediction; the AI check (a free model's real answer, Content-Length 31 for 78 bytes) |

## Notes (overruns, reverts, reviews run without a second model)

| Date | Lane | Note |
|---|---|---|
| 2026-12-16 | A | 02-02: the agent checked every claim against RFC 9110, 9112 and 9113 (one sentence changed: 408 is the shop's answer; §6.3 itself says to treat the message as incomplete and close the connection), then a second model family (Qwen, Groq free tier) reviewed it. Of its five findings, four were wrong when checked against the RFCs (e.g. it said §3.2 only allows 400 without Host; it requires it); one wording was sharpened (what each field *means* is shared by every version, not its wire form). |
