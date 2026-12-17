# Nexora Engineering — for the owner to review

Agents working under `HANDOFF.md` never stop to ask the owner. Anything that needs the owner is written here
instead, newest first, and work continues. The owner reviews in batches; requested changes go back to the
right lane as new work.

## Waiting for you (steps only you can do)

Each step is written click by click by the agent that needs it.

| Date | Lane | Phase | What you need to do | Why it matters |
|---|---|---|---|---|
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
| 2026-12-17 | B | The Engineering hub, module pages, interview practice and labs (P30, [Gurudeep306/Nexora#415](https://github.com/Gurudeep306/Nexora/pull/415)) | Signed in as staff, open https://nexoraguru.in/engineering on a computer, a phone and the desktop app: your own request hop by hop, What if…, Look up a name, the path, a module (Module 2), Interview practice and Labs. Everyone else still sees "coming soon" until Release 1; to open it earlier, tell Claude. |

## Notes (overruns, reverts, reviews run without a second model)

| Date | Lane | Note |
|---|---|---|
