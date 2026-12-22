# Pattern figures (`client/src/motion/regular/`)

One part of Nexora Motion, for the question "is this language regular?". It draws strings with their parts,
memory meters, bins of strings, sets and edited machines. Lessons use it through a small JSON file:

```
content/gate-notes/<subject>/patterns/<name>.json   →   :::pattern{#fig-x spec="<name>"}
```

The notes build refuses a bad file (`patternSpecProblems` in `spec.ts`). Gallery in dev:
`/viz-lab?pattern=toc` or `/viz-lab?pattern=toc/toc-05-band,toc-05-game`. A finite automaton on its own is a
`:::machine` (`automata.md`), not a pattern.

## What to write

```json
{
  "title": "The same string, two conditions",
  "hint": "The shaded band allows a difference of at most 2.",
  "scene": "band",
  "tries": ["000111", "010011"]
}
```

`title` (80 characters) is required, `hint` (160) is one line under the picture. `tries` are strings of at most 10
symbols; the reader can also type one. Then either a `scene` or a `task`:

| `scene` | Fields | Shows |
|---|---|---|
| `pile` | `pieces`: anbn, an | finite pieces against their endless union |
| `plate` | `op`: union, intersection | a regular result that says nothing about its parts |
| `edit` | `source`: abstar-ab, aab-star, astar-bstar; `op`: prefix, suffix, reversal, half, repeat | which part of a DFA changes |
| `regions` | | P ⊇ Q, one combination shaded at a time |
| `limit` | `most`: 1 to 3 | the finite DFA of aⁿbⁿ with a limit |
| `meter` | `meter`: owed, mod3, order; `room`: 2 to 6 | what must be remembered, against the states there are |
| `band` | | a condition at every prefix, against one at the end |
| `swallow` | `form`: wxwR, wxw, xwwR | the middle takes letters from w |
| `pair` | `pair`: "110,011", "10,01", "000,111" | do two patterns take turns? |
| `numbers` | `numbers`: powers, threes | binary against unary |
| `game` | `language`: anbn, palindromes, squares, even-length, ww, fewer-a, powers; `p`: 2 to 4 | every legal cut of the pumping lemma |
| `lengths` | `loops`: two of `{ letter, first, loop }`; `p` | does p work as a pumping length? |
| `survive` | | a language that passes the lemma and is not regular |
| `bins` | `language`: even-a, ends-ab, length-3, a-star-b-star, has-ab | Myhill–Nerode classes, one string at a time |
| `grid` | `language`: anbn, a-at-least-b, same-mod-3 | strings against endings |
| `endless` | `loop`: useful, lost, unreachable | finite or infinite: is there a loop an accepted string can use? |
| `sieve` | `hard`: equal, unequal, double, palindromes, more | a mixed-up language cut with a regular one |
| `mix` | `op`: union, intersection, cover, product, star | non-regular parts, a regular result |
| `tiles` | `lengths`: "2,3", "3,5", "4,7", "5,8", "4,6", "6,9", "3,6", "3,5,7", "6,10,15" | which lengths the star of a one-letter language reaches |
| `letters` | `op`: image, preimage, quotient | the machine edits for h(L), h⁻¹(L) and L / R |
| `rows` | `rows`: double-b, marker, never-below, pairs, divides, sum, copy, more-a, shield | starts against endings: every row is new, so no finite number of states is enough |
| `line` | `set`: powers, oblong, fibonacci, coprime, either | the lengths of a one-letter language and their gaps |
| `follows` | `given`: 1 to 3 expressions in A and B; `want`: one; `link`: none, apart, inside | does knowing the given sets fix the wanted one? |

| `task` | Fields | The reader |
|---|---|---|
| `cut` | `p` | plays the opponent of the pumping lemma |
| `separate` | `rounds` of `{ language, u, v }` | finds a separating ending, or says there is none |
| `sort` | `items` (4 to 10) of `{ text, regular, why }` | says regular or not |

## Files

- `rules.ts`: languages, cuts, pumping lengths, separating endings. No drawing.
- `frames.ts`: from a scene to its steps (a title, a reason, a list of panels).
- `spec.ts`: the file format and its check.
- `PatternStage.tsx`: draws the panels, each in one place from step to step. Machines go to the automata stage.
- `PatternFigure.tsx`: the knobs and the `Figure` shell. `CutTask`, `SeparateTask`, `SortTask`: the tasks.

`tests/regular-figures.test.js` checks the rules against brute force and every scene at every setting. A new
scene joins that list. Verdicts typed in a file (`sort`) are derived again in `content/gate-notes/_checks/toc/`.
