# NexoraGuru for Mac and Windows

Real desktop apps built with [Tauri 2](https://tauri.app) (MIT/Apache-2.0)
from one codebase: `NexoraGuru.dmg` for Mac (Apple chip and Intel in one app)
and `NexoraGuru-setup.exe` for Windows 10 and 11. Same accounts, same database,
same pages and animations as nexoraguru.in, in its own window with its own
icon, menu and sign-in.

## How it works

```
┌──────────── NexoraGuru app ────────────┐
│  window (WebKit on Mac, WebView2 on Win)│
│     │ http://127.0.0.1:47821           │
│  bridge (src-tauri/src/bridge.rs)      │──── /api, /socket.io, uploads ──→ nexoraguru.in
│     ├─ pages: latest from the server,  │      (same server, same database)
│     │  kept in the app's cache         │
│     └─ built-in copy of client/dist    │  ← first launch, and when offline
└────────────────────────────────────────┘
```

- **Pages always match the website.** Each launch the bridge asks the server
  for the current page. When it is a new version of the site, the bridge
  downloads that version's files in the background (`fetch_whole_build`).
  So a change merged to `main` reaches the app by itself, with nothing to
  install. The copy of `client/dist` built into the app is only the backup.
- **Data is shared.** Every `/api`, `/socket.io` (live updates, calls,
  messages), `/uploads` and `/auth` request goes to the NexoraGuru server.
- **Sign-in stays in the app.** The bridge keeps the sign-in cookie in its own
  jar (`~/Library/Application Support/in.nexoraguru.desktop/signin.json`). The
  window only ever talks to 127.0.0.1, so macOS never blocks it as a
  third-party cookie, and you stay signed in between launches.
- **New versions show up while the app is open.** Every 90 seconds, and
  whenever the window comes back to the front, the page asks the bridge
  whether the site has a newer version (`/__nexora-app/version`; the bridge
  asks the server at most once a minute). If you're away from the window the
  app reloads quietly; if you're using it, a small "A new version of
  NexoraGuru is ready · Reload" bar appears. It never reloads by itself during
  a test, the exam console, Live, or while something you typed is on the page
  (`src/app.js`, which the bridge adds to the top of every page).
- **Notifications:** the site's alerts (new messages while the window is in
  the background) become Mac or Windows notifications.
- **Only the app's own window can use the bridge.** It carries your sign-in,
  so it refuses any request for another address (DNS rebinding), from another
  origin, or marked cross-site by the browser: a web page open in your browser
  can't reach your account through it.
- **No internet:** a calm "You're offline" screen that reopens the app by
  itself when the connection is back. On a slow connection the app opens from
  its saved copy.
- **The app updates itself** for changes to the app's own frame (this
  folder): it checks GitHub a few seconds after it opens, every hour while
  open, and from *Check for Updates*. A new version downloads in the
  background; on a Mac it is installed in place straight away, then one
  question offers **Restart now** (or it opens next time). On Windows the
  installer runs when you choose Restart now and reopens the app. Updates are
  signed; the app refuses any update not signed with the project's key.
- **Opened from the download?** macOS runs an app opened from the `.dmg` or
  Downloads from a read-only copy, where it can't update. The app notices and
  offers **Move to Applications**: it copies itself there, reopens from there
  and keeps you signed in.
- **A Mac menu:** Check for Updates, Open at Login; File → Open This Page in
  the Browser (⇧⌘O), Print (⌘P); Edit (copy, paste, undo); View → Reload
  (⌘R), Zoom In/Out/Actual Size (⌘=, ⌘−, ⌘0, remembered), full screen;
  Go → Back (⌘[), Forward (⌘]), Home (⇧⌘H); Help → Reset NexoraGuru (forgets
  saved pages and the sign-in, then restarts).
- **On Windows** a tray icon has the same options (Open, Open this page in the
  browser, Check for updates, Open at login, Reset, Quit); inside the window
  the usual keys work (Ctrl+C/V, Ctrl+R, F5, Ctrl +/−, Ctrl+P, Alt+←).
- **The window opens where and how big it was last time**, on the site's dark
  colour (no white flash).
- **Links to other sites** open in the default browser; YouTube and Vimeo
  embeds play in the page. Links to nexoraguru.in open inside the app.
- **Sign in with Google or GitHub** goes through the browser, the way OAuth
  for apps is meant to work (RFC 8252): Google refuses its sign-in inside
  apps, and GitHub's own sign-in offers "Continue with Google", passkeys and
  saved sign-ins that only work in a real browser (inside the window they
  ended in "We could not validate the response from your social login
  provider"). The app opens `/auth/<provider>?app_port=…&app_state=…` in
  the browser and shows "Continue in your browser". After Google, the server
  (`src/app-handoff.js`) sends the browser to the app on this computer with a
  one-time pass (2 minutes, single use, only its hash is kept). The app checks
  the state it made, swaps the pass for its own session (`POST
  /auth/app-pass`) and signs its window in; the browser tab says it can be
  closed. A new user finishes sign-up (choosing a username) in the app. *Connect
  GitHub* in Settings still runs in the window, because it needs the app's session. **Downloads** go to Downloads.
- **Camera and microphone** (Live, calls, video explanations, voice) ask for
  permission once, like any Mac app.

## Installing (for students)

**Mac:**

1. Download **NexoraGuru.dmg** from
   https://github.com/Gurudeep306/Nexora/releases/download/desktop/NexoraGuru.dmg
2. Open it and drag **NexoraGuru** onto **Applications**.
3. Open NexoraGuru from Applications. The first time, macOS says it can't
   check the app (it is not paid-signed with Apple). Open **System Settings →
   Privacy & Security**, scroll down and click **Open Anyway**, then
   **Open**. This is needed only once.
4. Always open it from **Applications**, not from the `.dmg` window or
   Downloads: macOS keeps those copies read-only, so the app can't update
   itself there. If you open it from there anyway, the app offers **Move to
   Applications** and reopens from there by itself, still signed in.

**Windows:**

1. Download **NexoraGuru-setup.exe** from
   https://github.com/Gurudeep306/Nexora/releases/download/desktop/NexoraGuru-setup.exe
2. Open it. If Windows shows "Windows protected your PC", click **More info →
   Run anyway** (once). It installs for your account only, with no
   administrator password, and adds NexoraGuru to the Start menu.

Removing these one-time warnings means paid signing: Apple's Developer
Program ($99 a year) on Mac; on Windows a code-signing certificate, or
[SignPath Foundation](https://signpath.org), which signs open-source projects
for free after an application. The builds are ready for either.

## Building

The GitHub workflow `.github/workflows/desktop-apps.yml` builds and tests both
(runner labels from github.com/actions/runner-images, free for public repos):

- **mac-build** on an Intel Mac: one `.dmg` with the Apple-chip and Intel app;
- **mac-test** on an Intel Mac: installs that `.dmg`, opens the app,
  checks it answers, keeps a screenshot, then **the update test**: the
  installed app updates itself to this build from a release-like HTTPS server
  on the test Mac (`scripts/update-server.mjs`, `scripts/test-certs.sh`):
  download, signature check, swap, and the restart on the same port;
- **windows**: builds `NexoraGuru-setup.exe`, installs it silently, opens the
  app, checks it answers, keeps a screenshot, then the same update test (the
  installer runs and reopens the app);
- every install test also runs **the deep check** (`scripts/smoke.mjs`) on the
  installed, running app: the page opens, the built-in site and GATE figures
  are inside and served unchanged, the update helper and the new-version check
  answer, the sign-in check and the live connection reach the real server, and
  requests from another website or marked cross-site are refused;
- **publish** (only on `main`, after the build, the Mac test and Windows passed): the files and
  `latest.json` go on the `desktop` release.

It runs when `desktop/` changes, on pull requests and on `main`, or by hand
(*Run workflow*). Website changes need no new build.

After each release, **Desktop apps · after release**
(`.github/workflows/desktop-after-release.yml`) installs the published `.dmg`
on an Apple-chip Mac, runs the deep check and updates the app from the real
release. It is separate so a busy Apple-chip queue never turns a pull request
red.

The update test uses `NEXORA_UPDATE_SELFTEST=<latest.json address>`: the app
then updates from there at once without asking. The signature is still checked
against the key built into the app, so it can't install anything else.

On a Mac you can build it yourself:

```bash
npm ci --prefix client && (cd client && npx vite build)
cd desktop && npm ci && npx tauri build --target universal-apple-darwin --bundles app,dmg
```

On Windows: the same, with `npx tauri build --bundles nsis`.

Test the bridge on any computer, with a normal browser:

```bash
cd desktop/src-tauri
cargo run --example bridge -- ../../client/dist http://localhost:3000 47900
# open http://127.0.0.1:47900/
```

`NEXORA_SERVER=http://localhost:3000` makes the app itself use a local server.

## The update-signing key

Updates are signed with a key pair made by `npx tauri signer generate`. The
public half is in `src-tauri/tauri.conf.json` (`plugins.updater.pubkey`). The
private half is the repository secret `TAURI_SIGNING_PRIVATE_KEY` (and
`TAURI_SIGNING_PRIVATE_KEY_PASSWORD`, empty). It is never committed. If it is
lost, make a new pair, put the new public key in the config and the new
private key in the secret; apps already installed then need the new `.dmg`
once.

## Icon

`icons/app-icon.png` is drawn from the NexoraGuru mark by
`node scripts/make-icon.cjs`; `npm run icon` makes every size in
`src-tauri/icons/`.

## What differs from a browser

- **Alerts with the app closed** (Web Push) don't exist in an app's web
  view. Alerts work while the app is open.
- **Sharing the whole screen in Live** may be refused by the Mac web view;
  camera, microphone and the teaching board work.
- **Voice commands** use the site's own speech service when the web view has
  no built-in recognition (the site already falls back to it).
