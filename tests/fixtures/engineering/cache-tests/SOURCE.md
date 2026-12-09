# HTTP cache tests subset

From https://github.com/http-tests/cache-tests at commit
`7e1c8d5c96a33fd674440810cc7eab9323eb3bf1` (licence: `LICENSE`, 3-clause BSD).

- `tests/`: the test definitions, unchanged.
- `test-engine/client`, `lib`, `server`: the suite's own client and origin
  server, unchanged; files for the result viewer were left out.
- `results/{chrome,firefox,safari}.json`: the published browser results at that
  commit, with their traces removed.

`scripts/engineering/wpt/cache-tests.mjs` runs the suite against the Browser
model's cache and compares the model with the three browsers.
