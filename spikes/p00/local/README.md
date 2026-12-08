# P00 spikes run on a workstation (throwaway)

Each folder is one spike; results are in `docs/engineering/RISKS.md` ("Spike results").
`npm i` with the versions in package.json, then e.g. `node s7/lay.mjs`.
Browser spikes use Playwright's Chromium; `serve.cjs <dir> <port>` serves a folder with brotli.
S8's 200 files are listed in `s8/list.txt` (paths in the main repository at commit 0c2a3269).
S10 expects the suites cloned into `../suites` (see `s10/run.mjs`).
