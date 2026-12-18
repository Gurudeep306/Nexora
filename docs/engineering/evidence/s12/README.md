# Spike S12: stripping TypeScript types in the browser (2026-12-10)

**Question** (`RISKS.md` R45, the spike table). Module 13's lesson code is
TypeScript, and jsrun runs only JavaScript. Which tool should remove the
types in the browser? We compared licence, download size, speed on the phone
profile, and whether every line stays where it was. Line numbers matter
because jsrun's steps, the Code pane's highlight and error messages all
point at lines of the lesson's own code.

**Answer: sucrase 3.35.1** (MIT). Use its `typescript` transform only, with
`disableESTransforms`. Recorded in `TECH.md` §4 and §6 item 7.

## The candidates

| Tool | Version | Licence | Brotli size | Keeps every line? |
|---|---|---|---|---|
| sucrase | 3.35.1 | MIT | 39 KB | Yes, for all of the code tested (below) |
| TypeScript `transpileModule` | 6.0.2 (the site's version) | Apache-2.0 | 778 KB | No: it drops blank lines (77 lines → 51) |
| esbuild-wasm | 0.28.2 | MIT | 13 KB script + 2,643 KB WebAssembly | No: it reprints the code (77 → 49) |
| ts-blank-space | 0.10.1 | Apache-2.0 | 781 KB (it needs the TypeScript package) | Yes, but only for "erasable" TypeScript: a parameter property gives broken code |
| amaro (Node's own stripper, SWC) | 1.3.0 | MIT | — | Strip mode yes, but it refuses parameter properties; its build needs Node's `util`, so it does not bundle for the browser |

Sizes are each tool bundled for the browser with esbuild (minified, ES
module), then compressed with brotli at quality 11.

## Lines kept

`sample.ts.txt` is a 77-line parking-lot design, the shape of a low-level
design round. It has interfaces, a type-only import, generics with defaults,
an abstract class, `declare`, `readonly` and `private` fields, a type
predicate, `!`, `as`, `satisfies`, overloads, `implements`, and a parameter
property. Its last line throws on purpose.

- With sucrase, the output has 77 lines and the error is reported at line 76,
  the same as the source.
- TypeScript reports line 50 and esbuild line 48.
- In an "erasable" copy (the parameter property written as a field),
  ts-blank-space and amaro also keep line 76.

`enum.ts.txt` adds an enum, a `const enum`, public and protected parameter
properties, and an old-style `<number>` cast. Sucrase keeps all 16 lines,
the error stays on line 15, and the program prints the same values as the
source.

## Speed on the phone profile

The test ran in Chromium with the CPU slowed 4×, the same profile as
`scripts/engineering/jsrun-browser.mjs`. Each tool ran 3 times; each cell
lists the three runs.

| Tool | Ready (load and start) | First strip | 77 lines | 770 lines |
|---|---|---|---|---|
| sucrase | 27 / 29 / 33 ms | 36 / 40 / 36 ms | 4.0 / 3.9 / 3.9 ms | 15 / 15 / 17 ms |
| TypeScript | 622 / 701 / 669 ms | 272 / 297 / 279 ms | 18 / 22 / 18 ms | 74 / 74 / 75 ms |
| ts-blank-space | 631 / 636 / 635 ms | 54 / 53 / 48 ms | 5.2 ms (all three) | 21–22 ms |
| esbuild-wasm | 105 / 116 / 117 ms | 257 / 225 / 229 ms | 11–14 ms | 18–24 ms |

On a full-speed laptop in Node (mean of 50 runs on the 77-line file):

| Tool | Time |
|---|---|
| sucrase | 1.1 ms |
| TypeScript | 5.4 ms |
| ts-blank-space | 0.6 ms |
| esbuild | 3.8 ms |
| amaro strip | 0.2 ms (erasable code only) |

## Limits to keep in mind

- None of these tools checks types. That is fine here: lesson code is
  checked by `tsc` when it is written, and a learner's own types never stop
  their code from running, just as with Node's type stripping.
- Sucrase's last release was November 2025. It is a small, stable project
  with one job. P44 puts it behind `adapters/`, so it can be replaced in one
  place.

## Run it again

1. Make an empty folder.
2. Install the tools there:
   `npm i typescript@6.0.2 sucrase@3.35.1 esbuild-wasm@0.28.2 esbuild ts-blank-space@0.10.1 amaro@1.3.0`
3. Copy `strip.mjs`, `bench.cjs` and `page.html` into it.
4. Copy `sample.ts.txt` as `sample.ts` and `enum.ts.txt` as `enum.ts`.
5. Run `node strip.mjs` (lines and Node speed).
6. Bundle each tool into `dist/` with esbuild, as described above.
7. Run `node bench.cjs` (phone profile, Playwright's Chromium).
