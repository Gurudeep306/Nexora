# The shop

The course's shop (phase P12): the app the HTTP lessons run, written with the
course's server framework `nexora:server` (`docs/engineering/CONTRACTS.md` C4).

| File | What it is |
|---|---|
| `catalog.js` | The items and their prices. An order's price always comes from here, never from the request. |
| `pages.js` | The pages: small functions that turn data into HTML, escaping every value from outside. |
| `server.js` | The shop as it starts: the POST that places an order answers with the "Thank you" page itself. |
| `server-prg.js` | Fix 1, Post/Redirect/Get: the POST answers 303 to `GET /orders/:id`. |
| `server-key.js` | Fix 2: the POST needs an `Idempotency-Key` header, and a repeated key gets the first answer. |
| `server-check.js` | Lesson 02-02's fix: the POST reads only a form or JSON (415 otherwise) and refuses an order that names no item it sells (400). |

The files carry no comments on purpose: lessons show them line by line, and
each line's explanation is in the lesson's language file (`LESSON-SPEC.md`
§4–5), so it can be translated.

Lessons use copies of these files in their own `code/` folder, and the lab
server serves `server.js` with its pages in the learner's real browser at
`/lab/checkout/` (`content/engineering/lab-apps/checkout/`).
`tests/engineering-shop.test.js` runs every version and fails when a copy
drifts from this folder.
