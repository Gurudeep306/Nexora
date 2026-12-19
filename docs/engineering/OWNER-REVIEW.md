# Nexora Engineering — for the owner to review

Agents working under `HANDOFF.md` never stop to ask the owner. Anything that needs the owner is written here
instead, newest first, and work continues. The owner reviews in batches; requested changes go back to the
right lane as new work.

## Waiting for you (steps only you can do)

Each step is written click by click by the agent that needs it.

| Date | Lane | Phase | What you need to do | Why it matters |
|---|---|---|---|---|
| 2026-12-17 | B | P30 | Open https://nexoraguru.in/engineering on your computer, on your phone and in the desktop app. Click around the hub, a module, the labs, interview practice and, once it is live, "Today's incident". Then say "Engineering hub approved" (or what to change) | The phase is done only with your approval; after it, the old design prototype (`/engineering-prototype`) is removed |
| 2026-12-16 | B | P29 | Two DNS records, one Cloudflare token, one command on the server: [the steps below](#p29-the-live-probes-on-the-server-about-15-minutes) | Turns on your visitors' own TLS hello and the "Make a fresh connection" button on the hub; until then the hub shows its labelled fallback |

### P29: the live probes on the server (about 15 minutes)

Everything is built and tested; these steps switch it on. The script checks
itself and puts everything back by itself if the site stops answering.

**A. Two DNS records** (Cloudflare):

1. Open https://dash.cloudflare.com, sign in, and open **nexoraguru.in**.
2. Left menu: **DNS → Records**. Find the record named **api** and note its
   IPv4 address (the server's address).
3. Press **Add record**. Type **A**, Name `hello.lab`, IPv4 address: the same
   address. Click the orange cloud so it turns **grey ("DNS only")**. Press **Save**.
4. Press **Add record** again. Type **A**, Name `*.probe`, the same address,
   **grey cloud**. Press **Save**.

**B. A Cloudflare key for the *.probe certificate** (Claude never sees your
password, and you never paste the key into a chat):

1. Top right: your profile icon → **My Profile** → **API Tokens** → **Create Token**.
2. Next to **Edit zone DNS**, press **Use template**.
3. Under **Zone Resources** choose **Include → Specific zone → nexoraguru.in**.
4. Press **Continue to summary**, then **Create Token**, then **Copy**.

**C. One command on the server** (Azure):

1. Open https://portal.azure.com, search **nexora-api** at the top, open the virtual machine.
2. Left menu: **Operations → Run command → RunShellScript**.
3. Paste this line, then replace `PASTE-THE-KEY-HERE` with the key you copied
   (keep the quotes):

   ```bash
   CF_API_TOKEN='PASTE-THE-KEY-HERE' bash /opt/nexora/deploy/lab-net/setup.sh
   ```

4. Press **Run** and wait (up to 5 minutes). Send Claude a screenshot of the
   output. The last line says what is on: DNS lookups, the hello reader and
   fresh connections.
5. On your phone (mobile data), open https://nexoraguru.in/lab/net/panel and
   send a screenshot. `"hello":"live"` and `"fresh":"live"` mean it worked.

The key is stored on the server for Caddy only (a root-only file). Azure keeps
the Run command's text in your own account's history; if you prefer, make a
new key later in Cloudflare, delete the old one, and run step C again with it.

**To undo everything:** in the same Run command box, run
`bash /opt/nexora/deploy/lab-net/rollback.sh`.

## Shipped for review after the fact

Lessons, outlines, designs and views shipped under `HANDOFF.md` §1.2.

| Date | Lane | What (with link) | What to look at |
|---|---|---|---|
| 2026-12-17 | B | Seeded variants (P33): each learner's check has their own numbers, and lesson 02-01's check gains a seventh question, c7, whose answer the Sandbox works out by running the lesson's first server | Open https://nexoraguru.in/engineering/02-01-refresh-warning, go to the check: c7 names an item and a number of refreshes that are yours; after "Try again" they change. The other six questions are as you approved them |
| 2026-12-17 | B | A new lesson view, "Data": what the server's stores hold after each step (lane A's ask 3) | Signed in as staff, open https://nexoraguru.in/engineering-gallery?section=data in light and dark and on a phone |
| 2026-12-17 | B | Lessons can show two worlds side by side and knobs of their own (lane A's ask 2, for 02-03) | Seen in lessons once lane A uses them; the parts themselves are in the gallery's "Two worlds" and "What-if knobs" |
| 2026-12-17 | B | Nexora Engineering open to everyone (P30, second pull request): the menu item, a Dock pin for new members, and trying it without an account (the hub, the labs and lessons 00-00 and 00-01; progress joins the account on sign-in) | Signed out, open https://nexoraguru.in/engineering: the light frame with "Sign in", the live panel, lesson 00-00. Then sign in: one line says your learning joined your account. To hide it again from everyone but staff, set `HUB_OPEN` to false in `client/src/pages/engineering/release.ts` (ask Claude) |
| 2026-12-17 | B | The Engineering hub, module pages, interview practice and labs (P30, [Gurudeep306/Nexora#415](https://github.com/Gurudeep306/Nexora/pull/415)) | Signed in as staff, open https://nexoraguru.in/engineering on a computer, a phone and the desktop app: your own request hop by hop, What if…, Look up a name, the path, a module (Module 2), Interview practice and Labs. Everyone else still sees "coming soon" until Release 1; to open it earlier, tell Claude. |
| 2026-12-16 | A | Lesson 00-00 "What are a client, a server, a request and a database, in plain words?" (https://nexoraguru.in/engineering/00-00-words), out of draft | The five words on the shop; the typo that gives a 500. Changed after review: a browser may keep its connection open or reuse a saved copy; some apps use a hosted database directly; "stateless" is named |
| 2026-12-16 | A | Lesson 02-03 "PUT, PATCH or POST?" (https://nexoraguru.in/engineering/02-03-put-patch-post) | The incident (a PUT with only the pin code wipes the address); each method sent twice after a lost answer; the "add ₹50" PATCH; the AI check (a free model's merging PUT keeps the old landmark) |
| 2026-12-16 | A | Lesson 02-02 "What is actually inside a request and a response?" ([#406](https://github.com/Gurudeep306/Nexora/pull/406), https://nexoraguru.in/engineering/02-02-inside-a-request) | Try "Send your own" under the stage (delete Host, type `get`, change the version); the Hindi Content-Length prediction; the AI check (a free model's real answer, Content-Length 31 for 78 bytes) |
| 2026-12-17 | A | Module 15's toy machine and its two new views, Machine and Bytes ([#416](https://github.com/Gurudeep306/Nexora/pull/416); staff: https://nexoraguru.in/engineering-gallery?section=machine) | The memory is a table (cell, number, what the number means as an instruction, "Runs next"), not a row of boxes: a row cut the words on phones. Is this how you want a beginner's first computer to look? |
| 2026-12-17 | A | Module 15 outline, `docs/engineering/modules/15.md` ([#416](https://github.com/Gurudeep306/Nexora/pull/416)) | The lab's part two is now "multiply by adding": "find the largest number" does not fit in the machine's 16 cells (`RISKS.md` R53). The detective case adds a cell-size knob (1 or 2 bytes). Second review: a free open model from another family read it in four parts; taken: syntax vs runtime errors in 15-03 (Python reads the whole file first), requests and responses named in 15-07, the lab's first part renamed "Add up 1 to n"; not taken: the reviewer's claim that ASCII has no 128 characters (it has exactly 128) and that `last-save-wins` is the marked answer (it is the misconception). |
| 2026-12-17 | A | Lesson 15-01 "What does a computer actually do?", with Module 15's placement check (8 questions) and lab (`content/engineering/15-from-zero/`) | Published: every gate passed (the checker, key events, the browser lesson run in four set-ups, a second review). The lab's two programs are plain text for the toy machine, so the lab runner now gives tests the learner's files (`lesson/labRun.ts`, `src/engineering/judge.js`). A long run's step is titled by how it ended, and the screen lists only its last three numbers. Second review by a free model of another family (qwen3.8-27b on Groq's free tier), read part by part: taken were a note that some instructions choose the next box, "took the 2 from cell 6", why cell 5 is only a number, that a "64-bit" phone still has 32-bit instructions, and that real processors overlap instructions and have richer ones. Not taken: the claim that Hack keeps program and data in one memory (Nand to Tetris gives Hack a separate instruction ROM, project 5), and points that came from seeing a part without the rest of the lesson. |

## Notes (overruns, reverts, reviews run without a second model)

| Date | Lane | Note |
|---|---|---|
| 2026-12-16 | A | 02-02: the agent checked every claim against RFC 9110, 9112 and 9113 (one sentence changed: 408 is the shop's answer; §6.3 itself says to treat the message as incomplete and close the connection), then a second model family (Qwen, Groq free tier) reviewed it. Of its five findings, four were wrong when checked against the RFCs (e.g. it said §3.2 only allows 400 without Host; it requires it); one wording was sharpened (what each field *means* is shared by every version, not its wire form). |
| 2026-12-16 | A | 00-00 and 02-03: second reviews by another model family (Qwen, Groq free tier), each finding checked against the RFCs first. 02-03: "safe" defined at first use, `If-Match` named, one phrase softened, the merge patch's media type named. 00-00: "does not stay connected" corrected (HTTP/1.1 keeps connections open), caching and directly used database services mentioned, 500 described as an unexpected problem (RFC 9110 §15.6.1), "stateless" named. Not applied: claims the RFCs contradict. |
| 2026-12-16 | A | P12 is marked done while 00-01 waits for lane B (ask 4, `RISKS.md` R52): P29 records a visit, but no view or lesson scene draws it yet. Lane A goes on to P42 and returns to 00-01 when the ask is done. |
