# NexoraGuru for Mac

A real Mac app (`NexoraGuru.app`, shipped as `NexoraGuru.dmg`) built with
[Tauri 2](https://tauri.app) (MIT/Apache-2.0). Same accounts, same database,
same pages and animations as nexoraguru.in, in its own window with its own
icon, menu and sign-in.

## How it works

```
┌──────────── NexoraGuru.app ────────────┐
│  window (macOS's own web engine)       │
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
  jar (`~/Library/Application Support/in.nexoraguru.app/signin.json`). The
  window only ever talks to 127.0.0.1, so macOS never blocks it as a
  third-party cookie, and you stay signed in between launches.
- **No internet:** a calm "You're offline" screen that reopens the app by
  itself when the connection is back. On a slow connection the app opens from
  its saved copy.
- **The app updates itself** for changes to the app's own frame (this
  folder): it checks GitHub a few seconds after it opens, and from
  *NexoraGuru → Check for Updates…*. Updates are signed; the app refuses any
  update not signed with the project's key.
- **A Mac menu:** Edit (copy, paste, undo), View → Reload (⌘R) and full
  screen, Window, Help → Open nexoraguru.in in the browser.
- **Links to other sites** open in the default browser; YouTube and Vimeo
  embeds play in the page. **Downloads** go to Downloads.
- **Camera and microphone** (Live, calls, video explanations, voice) ask for
  permission once, like any Mac app.

## Installing (for students)

1. Download **NexoraGuru.dmg** from
   https://github.com/Gurudeep306/Nexora/releases/download/mac-app/NexoraGuru.dmg
2. Open it and drag **NexoraGuru** onto **Applications**.
3. Open NexoraGuru from Applications. The first time, macOS says it can't
   check the app (it is not paid-signed with Apple). Open **System Settings →
   Privacy & Security**, scroll down and click **Open Anyway**, then
   **Open**. This is needed only once.

Removing the warning needs Apple's Developer Program ($99 a year) to sign and
notarise the app; the build is ready for that (`signingIdentity` in
`tauri.conf.json`).

## Building

The GitHub workflow `.github/workflows/mac-app.yml` builds it on a Mac
(Apple silicon and Intel in one app):

- a pull request that changes `desktop/` builds it and starts it once; the
  `.dmg` and a screenshot of the first launch are on the run's page;
- a push to `main` that changes `desktop/` (or *Run workflow*) also
  publishes it on the `mac-app` release, with `latest.json` for updates.

On a Mac you can build it yourself:

```bash
npm ci --prefix client && (cd client && npx vite build)
cd desktop && npm ci && npx tauri build --target universal-apple-darwin
```

Test the bridge on any computer, with a normal browser:

```bash
cd desktop/src-tauri
cargo run --bin bridge -- ../../client/dist http://localhost:3000 47900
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

- **Alerts with the app closed** (Web Push) don't exist in a Mac app's web
  view. Alerts work while the app is open.
- **Sharing the whole screen in Live** may be refused by macOS's web view;
  camera, microphone and the teaching board work.
- **Voice commands** use the site's own speech service when the web view has
  no built-in recognition (the site already falls back to it).
