# Matching figures (`client/src/motion/matching/`)

One part of Nexora Motion for “is one stack enough?”: counters, matching arcs, a stack beside a string, lengths on a
line, the pumping game, closure of languages, overlaps and prefixes. Written for chapter 8 of Theory of
Computation. A lesson uses it like an automaton figure (`docs/ui/automata.md`), with `"kind": "matching"`:

```
content/gate-notes/<subject>/machines/<name>.json   →   :::machine{#fig-x spec="<name>"}
```

```json
{ "kind": "matching", "figure": "pairs", "title": "Do the arcs cross?", "syms": ["a", "b", "c", "d"], "pairs": [[0, 3], [1, 2]] }
```

| `figure` | What the student sees and changes |
|---|---|
| `count` | A signed counter over the blocks. The weights, the condition and the string |
| `pairs` | Arcs between blocks that must be equal: nested, side by side, crossing, or three at once |
| `three` | One stack against three counts. Which pair it compares, and the string |
| `mirror` | Reverse, copy and “not a copy”, with the stack; `start` opens one of the three |
| `lengths` | Accepted lengths of a one-letter language, and a step to test |
| `pump` | The window slides, or the student cuts the string; every split can be tried |
| `tree` | Why the pumping lemma holds: a subtree pasted into itself; `letters` names the five symbols p, a, c, b, q of S → pRq, R → aRb \| c |
| `closure` | Union, concatenation, star as grammars; intersection and complement by example |
| `step` | A PDA and a DFA run in step: ∩ R and − R |
| `overlap` | Two conditions on aⁱbʲ, an operation, and the name of the result |
| `prefix` | Can this string still be saved? |
| `curve` | aⁱbʲ with a straight or curved condition on a grid, and one jump repeated |
| `loose` | A language that passes the pumping lemma and is still not context-free |
| `deterministic` | Complement, guesses, union and reversal for deterministic PDAs |
| `rename` | The letters of aⁿbⁿ replaced inside its grammar (homomorphism) |
| `grow` | S → vSy \| x, the first rule used again and again |
| `sift` | Strings of a language, and a regular filter that keeps some |
| `cutoff` | A quotient: endings of b’s cut off aⁿbⁿ |
| `jobs` | Build it yourself: a push or pop job for each symbol |
| `meet` | Build it yourself: two context-free languages with a given intersection |

- `rules.ts` decides every answer and holds no drawing; `frames.ts` turns a decision into steps; `layout.ts` places
  the picture for a width; `spec.ts` refuses a bad file at build time.
- `tests/matching.test.js` checks the answers against brute force and every picture at 238 px (an example on a 360 px phone), 254 and 640 px.
- Look at them in dev at `/viz-lab?machine=toc/toc-08-pumping`.
