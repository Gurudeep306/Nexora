# App preview and export

A learner's product, its pages and its server, running together in the
course, and downloadable as a normal folder that runs under Node
(`docs/engineering/ENGINES.md` §9). Built in phase P31; Module 14 (P32) and
the labs use it.

## How it works

```
frame (sandbox="allow-scripts", opaque origin, CSP: no network)
   │  fetch / link / form  ──postMessage──►  host (bridge.ts previewHost)
   │                                            │
   │  ◄── fetch result / new document ──────────┤
                                                ▼
                         Nexora Browser model (P05)  ──►  projectSite: public/ files, else
                                                          the learner's Sandbox server (P04)
```

| File | What it does |
|---|---|
| `bridge.ts` | `projectSite` (the product as one site), `frameDocument` (the page with the CSP and the bridge first, its scripts and stylesheets inlined), `bridgeScript` (the frame's `fetch`, links and forms become messages), `previewHost` (answers each message through the Browser model), `isFrameMessage` |
| `frame.ts` | `mountPreview(iframe, host)`: sets the sandbox, answers only messages from that frame's own window with the opaque origin "null" |
| `../../export/export.ts` | `exportProject` (the folder), `zip` (stored ZIP, UTF-8 names), `storesOf`, `crc32` |
| `../../export/template.ts` | generated from `scripts/engineering/export-template/files/` (main.js, the smoke test, the README) |

### Why the frame is safe

- `sandbox="allow-scripts"` and never `allow-same-origin`: the frame's origin
  is opaque, so it cannot read the site's cookies, localStorage or pages.
- A content security policy in the frame forbids every connection, frame and
  form post of its own (`FRAME_CSP`): the bridge is its only way out, and the
  host only answers the product's own origin.
- The host answers only messages from the preview frame's own window, and
  only well-formed ones (`isFrameMessage`).

### What the page can do

`fetch` (with string, URLSearchParams, Blob, buffer or FormData bodies),
links to the product's other pages, and forms; each goes through the Browser
model, so the Wire, Server and Data views see it. Scripts and stylesheets
that are files of the product are inlined; images and anything else outside
the product are not loaded in the preview (the export serves them normally).

## How we know it is right

- `tests/engineering-preview.test.js`: the fixture product
  (`tests/fixtures/engineering/products/notes`) answers a script of requests
  identically in the preview and exported under real Node (status, body and
  content type); the exported folder's own tests pass; Python's `zipfile`
  reads the ZIP back byte for byte; CRC-32 matches the standard check value.
- `scripts/engineering/preview-browser.mjs` (CI, Chromium, Firefox and
  WebKit): from inside the frame, localStorage, sessionStorage, cookies,
  the parent page and the network are all out of reach, the origin is
  "null", the bridge's fetch works, and a message from another window is
  ignored.

## How to debug it

- A page that does nothing in the preview: open the frame's document
  (`host.current()`) and look for an HTML comment "not loaded in the
  preview" where a script or stylesheet was not a file of the product.
- A request that fails: the Browser model's events (`fetch.start`,
  `request.build`, `cors.block`, `fetch.done`) say where it stopped.
- An export that does not start: run `npm test` in the exported folder.

## How to extend it

- A new kind of request from the page (XMLHttpRequest, WebSocket): add it to
  the bridge script, its message to `FrameMessage` and `isFrameMessage`, and
  its handling to `previewHost`; the CSP keeps blocking the real one.
- A new exported file: put it in `scripts/engineering/export-template/files/`
  and run `node scripts/engineering/export-template/build.mjs` (a test fails
  while `export/template.ts` is out of date).
