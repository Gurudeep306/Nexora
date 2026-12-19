# Messages: research note (lane C2, 2026-12-18)

Owner: "I want a redesign of the messages part, and the profile picture placed
properly in its box, not too big."

| Source | What we took |
|---|---|
| Apple Messages / iMessage HIG patterns (bubbles, runs, tail corner) | Rounder bubbles (18px) with the sender's corner tightened inside a run; your colour vs theirs |
| [Slack's message list](https://slack.design/) and Linear's inbox | The person's picture once beside the first message of a run; quiet chrome |
| Telegram / WhatsApp Web | Dates as small pills centred in the thread; a compact list with 36px pictures |
| The site's own premium layer | Community's colour (violet, Radix step 9 with white text at 5:1) for your bubbles and the open chat |

What changed (look only, plus pictures in direct chats):
- One rounded card holds the list and the chat on wide screens; the list sits on a soft tint.
- Your bubbles are violet; theirs are a soft grey (one step up in dark).
- A run of messages from the other person shows their picture (28px) beside the first one, in direct chats too (it was only in groups).
- Pictures: 36px in the list, 32px in the header, with a hairline ring; the online dot stays small at the edge.
- Dates are centred pills; the new-messages line is Community's colour.
- The alerts notice is one small line, and the formatting help under the composer shows only while you type.
