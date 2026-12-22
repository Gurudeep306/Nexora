# The languages course home: research and decisions

Pages: `/learn/languages` (the path), `/learn/languages/<language>` (one
language) and `/learn/languages/<language>?from=<other>` ("Your next
language"). Plan: `docs/languages/PLAN.md` §7; part 2 of `docs/languages/PARTS.md`.

## What was wrong

The old page was 41 rows in one list, 5,164 px tall at 1280, and about half of
them said "Being written" or "Not in Python". Nothing said where to start,
which stops belong together, or what a second language would cost.

## What other courses do

| Source | What it says or shows | What we took |
|---|---|---|
| **Duolingo**, the path ([post](https://blog.duolingo.com/new-duolingo-home-screen-design/)) | One path instead of a tree of choices, cut into units with descriptive names. The post gives no learning results, so we claim none | One line of eight named stages; one open at a time |
| **Codecademy**, career paths | A two-level syllabus; progress moves with every lesson, not only with a finished unit | Stage, then stop; a stop shows the pages read |
| **Brilliant**, learning paths | An order is suggested, any lesson can be opened | Nothing is locked |
| **Mimo**, path post | A path with the next step in front | One button: Start or Continue, named after the stop |
| **Exercism**, tracks | One track per language | A language has one page with its own chapters. Its docs say nothing on layout |
| **Glasgow thesis on learning a second language** ([record](https://theses.gla.ac.uk/82984/)) | What you know carries over when both syntax and meaning match, misleads when the syntax matches and the meaning does not, and does little when only the meaning matches and it goes unnoticed | The labels: same, same idea in new words, trap, not here. Traps can be shown alone |

| **Rust cheat sheet** ([cheats.rs](https://cheats.rs/)) | One page grouped by topic; each example beside its meaning | "On one page": code beside the name of the lesson that teaches it, grouped by stop, each line a link |

## Published code used

| Piece | From | Licence |
|---|---|---|
| The line of stages (`PathLine.tsx`) | Origin UI / coss vertical stepper `comp-529` ([repository](https://github.com/cosscom/ui)) | MIT. Recoloured with our tokens; stages are fold buttons, not wizard steps |
| Language choice, folds, dropdowns, cards | The site's own kit (`components/sc`, `components/ink`) | as listed in `docs/ui/libraries.md` |

## Decisions

- **The path changes with the language.** Choose a language at the top and each
  stage's sample line is in it; stops that language does not have are left out
  instead of being listed as missing.
- **"Your next language" is a comparison of 44 small jobs** in the seven
  languages (`pages/learn-ink/languages/compare-data.ts`). Each says what you
  type and what it prints, or that the compiler refuses it. A label is worked
  out from those two (`compare.ts`), never typed in by hand.
- **Rows that are the same fold into one line.** What differs is what the reader
  came for.
- **No percentages** such as "you know 80 % of Go". Nothing measures that.

- **The sheet for paper sets its own type size.** `sheetData.ts` works out how much is on it and picks the
  largest size that fits two sides of A4, using a named page ([MDN, `page`](https://developer.mozilla.org/en-US/docs/Web/CSS/page)).

## How the facts are checked

`node --experimental-strip-types scripts/languages/compare/verify.mjs` compiles
and runs every result (261 today) and writes `tests/fixtures/languages-compare.json`;
`tests/languages-home.test.js` fails when the page and the fixture differ.

A few results cannot be proved by one run, because the language promises
nothing. They carry `told` and rest on these sources:

| Claim | Source |
|---|---|
| C and C++: signed overflow and reading past an array's end are undefined | [cppreference, C behaviour](https://en.cppreference.com/w/c/language/behavior) |
| Java `HashMap` "makes no guarantees as to the order" | Oracle's JDK 25 API page for `HashMap` |
| Rust `HashMap` is visited in "arbitrary order" | the standard library page for `HashMap::iter` |
| Go: "The iteration order over maps is not specified" | [the Go specification](https://go.dev/ref/spec) |
| C++ `unordered_map` elements are "not sorted in any particular order" | [cppreference](https://en.cppreference.com/cpp/container/unordered_map) |
| Python `dict` keeps insertion order, official since 3.7 | What's New in Python 3.7 |
| JavaScript `Map` keeps insertion order | MDN, `Map` |

## Checked

1280 and 360 px, light and dark: axe finds nothing, no sideways scroll, no page
errors. From the home to a stop, through its pages to the next stop, without
a menu, at both widths.
