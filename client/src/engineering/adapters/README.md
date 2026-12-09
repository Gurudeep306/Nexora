# Adapters: the only files that import third-party libraries

Rule (`docs/engineering/TECH.md` §1 rule 3, `CONTRACTS.md` C1): every
third-party library the course uses sits behind one file in this folder.
Lessons, engines, views and the player import only these files, never the
library, so any library can be replaced by editing one adapter.

- One adapter per library, named after what it does (`messageformat.ts`
  for intl-messageformat), not after the library.
- The adapter exports our own small interface; no library type leaks out.
- The library's version is pinned exactly in `client/package.json`, and its
  licence is listed in `TECH.md` §4.

`npm run engineering:check` fails when a file under `client/src/engineering/`
outside this folder imports a package.
