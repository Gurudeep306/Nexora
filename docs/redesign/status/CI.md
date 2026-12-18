# Known CI problems

Kept by Lane C2 (docs/redesign/LANES.md §6.5). Any lane adds a row for a new problem; C2 fixes it and
marks it fixed. A failure listed here and still open: re-run the failed jobs once.

| Problem | How it shows | Cause | State |
|---|---|---|---|
| Lesson timing on a busy runner | "Engineering lessons in a browser (1)": `FAIL course/02-03: smoothness on the phone profile`, a step at 33–35 ms (limit 32) | The check slowed every machine 4×, so a busy runner was slower than the phone it imitates | Still failing after #461 (merged): on GitHub's runners the measured speed still gives the 4× maximum. Gurudeep306/Nexora#451 (failed again after its one re-run, 2026-12-17 14:34): `the slowest (median) took 34.9 ms of main-thread work (fix-1, key press 2); limit 32 ms; … machine benchmark index 2423-2539, CPU slowdown 4.0-4.0x`. Also hit Gurudeep306/Nexora#443 and #440 (passed on re-run). Open: C2, see LANES §4 |
| Two test files on one port | "Server tests": a server test gets answers from another file's server (e.g. `tests/admin.test.js` private mode 200 instead of 403, then 404s) | `freePort()` could give two files the same port at the same moment | Fix in review: Gurudeep306/Nexora#439 reserves each port |
| `node_modules` committed as a link | Local checkouts lose their installed packages (`Cannot find module 'dotenv'`) | A commit added a `node_modules` symlink | Fix in review: Gurudeep306/Nexora#456 / #457; after it merges, run `rm node_modules && npm install` if yours is a link |
