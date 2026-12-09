# P00: the checks only the owner can do

Phase P00 measured everything a machine can measure. Four checks need real
devices or the live server. Each one is short. Send the screenshots to
Claude in the P00 conversation (or in a new one, with this file), and Claude
writes the results into `RISKS.md` and `TECH.md` and finishes P00.

## 1. Your phone: the code editor and moving items (spikes S2 and S5, about 3 minutes)

1. On your Android phone, open the "Phone engine check" page that Claude
   sent you (a claude.ai link).
2. Section 1: do the six things in the list and tick each one that worked.
3. Section 2: tap **Start the test**. Keep the phone still for about 35
   seconds.
4. Take one screenshot of section 1 and one of the table in section 2.
5. If you have an iPhone or iPad, open the same page in Safari and do the
   same.
6. Send the screenshots, with your phone's name (for example "Redmi Note
   13").

## 2. Your computer: the code editor (spike S2, desktop part, 2 minutes)

The desktop app can show this course only after its pages exist (phase P08).
Until then, the closest check uses the same browser engines:

- On a Mac, open the same page in **Safari** (the Mac app's web view is
  Safari's engine).
- On Windows, open it in **Microsoft Edge** (the Windows app's web view is
  Edge's engine).

Do section 1 there, with the mouse and keyboard, and send one screenshot.

## 3. Your browsers: the "resend?" warning (spike S6, 5 minutes)

A machine cannot photograph a browser's own warning, so this one needs you.

1. On a computer, open https://httpbin.org/forms/post in **Chrome**.
2. Fill in any name and press **Submit order**. A page of text appears.
3. Press the browser's **Reload** button (or Ctrl+R / Cmd+R).
4. A warning appears. Take a screenshot of it, then press **Cancel**.
5. Do steps 1–4 again in **Firefox**, and in **Safari** if you have a Mac.
6. Send the screenshots. Claude copies the exact wording into the plan, and
   fixes the pilot lesson's quote if it differs.

## 4. The server (spike S11)

### 4a. Can the server ask the internet's DNS directly? (safe, 2 minutes)

This only reads; it changes nothing on the server.

1. Open https://portal.azure.com and sign in.
2. Search for **nexora-api** at the top and open the virtual machine.
3. In the left menu, open **Operations → Run command**.
4. Choose **RunShellScript**.
5. Paste this, then press **Run**:

   ```bash
   command -v dig >/dev/null || (apt-get update -q && apt-get install -y -q dnsutils >/dev/null)
   echo "--- a root server (198.41.0.4), asked directly over UDP:"
   dig +time=3 +tries=1 @198.41.0.4 in. NS | grep -E "status|SERVER|Query time"
   echo "--- the same question over TCP:"
   dig +tcp +time=3 +tries=1 @198.41.0.4 in. NS | grep -E "status|SERVER|Query time"
   ```

6. Wait for the output (up to a minute), take a screenshot and send it.

"status: NOERROR" means it works. "connection timed out" means Azure blocks
it, and the lesson uses its labelled Model view instead (`RISKS.md` R25).

### 4b. Passing one name through Caddy unread, and the wildcard certificate (later, with Claude)

This changes the live web server, so it is not a copy-and-paste step. When
you are ready (a quiet hour), start a Claude session with the server
connected and ask it to "do spike S11 part b from
docs/engineering/evidence/p00/OWNER-STEPS.md". Claude will:

- build Caddy with the layer-4 add-on next to the current one;
- test it on the side;
- switch only `hello.lab.nexoraguru.in`;
- keep the old Caddy ready to switch back in one command.

You will need to create one Cloudflare key yourself (Claude must never see
your Cloudflare password):

1. Open https://dash.cloudflare.com and sign in.
2. Top right: your profile icon → **My Profile** → **API Tokens** →
   **Create Token**.
3. Next to **Edit zone DNS**, press **Use template**.
4. Under **Zone Resources** choose **Include → Specific zone →
   nexoraguru.in**.
5. Press **Continue to summary**, then **Create Token**.
6. Copy the token, and paste it only into the secure box Claude's session
   shows you (never into a chat).

Then test from your phone on mobile data and from the college network (Wi-Fi):
open the test address Claude gives you and send a screenshot of each.
