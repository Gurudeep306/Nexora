# Computer Networks: the benchmark

**The bar is [`docs/gate/toc/BENCHMARK.md`](../toc/BENCHMARK.md), all of it**: the eight parts of a category, the numbers, the wording, the
tricks, the proofs and the checks. Read it first, and open two lessons of `/courses/cd` beside your own. This page holds what is
different here: formulas, and a higher bar for animations.

| In the `toc` page | Here |
|---|---|
| `node scripts/gate-notes/toc-benchmark.mjs NN` | `node scripts/gate-notes/toc-benchmark.mjs cn NN` |
| `python3 scripts/gate-notes/run_checks.py toc` | `python3 scripts/gate-notes/run_checks.py cn` |
| `_checks/toc/toclib.py`, `_tricks.py` | `_checks/cn/cnlib.py`, `_checks/cn/_tricks.py` |
| `tests/automata.test.js` | `tests/network-figures.test.js`, `tests/network-<topic>.test.js` |
| Figure files `toc-NN-…`, practice ids `nx-toc-NN-MM-…` | `cn-NN-…`, `nx-cn-NN-MM-…` |
| Look at figures in `/viz-lab?machine=toc/…` | `/viz-lab?machine=cn/…` |

**The text is held to [`TEACHING.md`](TEACHING.md)**: every lesson and every category starts from the problem, not from the concept.

## 1. Formulas are made, not given

Every formula of the course is **derived in front of the student**, in a figure, from the picture it was measured on:

1. The event happens in the picture (a frame crosses, a window stands still, a fragment is cut).
2. Each length or count that matters is marked **there**, and its symbol appears in the formula in the same step.
3. The formula is put together one term at a time. The step says why this term is there.
4. One line of numbers, from the reader's own values.
5. The nearest wrong formula and the case that breaks it (2 Tp forgotten, 1 + 2a against 2a, 2^k against 2^k − 1).

**Every formula has both, without exception** (the owner, 2026-12-23: "proper derivation of each formula … with proper examples"):

- its **derivation** in a figure, as above, and
- a **worked example** of its own: real units, every step written out, each number traced back to the question's words, and a check that the
  result is sensible (its units, a limit case, or a second way).

The same holds for a **procedure** that makes a value: how an address, a mask, a checksum, a CRC, a window or a routing table comes about is built
piece by piece in front of the reader, on a full example, not stated.

**The formula ledger** makes this measurable. Each chapter lists its formulas in `docs/gate/cn/formulas/NN.json`:

```json
[{ "id": "stop-and-wait-efficiency", "name": "Efficiency of Stop-and-Wait", "tex": "\\eta = \\frac{1}{1 + 2a}",
   "when": "the acknowledgement's transmission time is negligible", "wrong": "1 / (1 + a): forgets the way back",
   "lesson": "stop-and-wait", "derive": "fig-efficiency", "example": "ex-efficiency" }]
```

`derive` is the id of the figure, `example` the id of the worked example, both in that lesson. `_checks/cn/formulas.py` fails when one is missing, or when a
lesson has a **Rule** with a formula that no entry covers. The formula sheet of the course is made from these files.

The formula stands in the lesson once more as a **Rule**, with its conditions. No formula appears before its derivation.

## 2. The animation bar

Every figure, small or big. **M**: a program checks it. **R**: you look, and say in your report that you did.

| | The bar | |
|---|---|---|
| **True** | Everything shown is computed by the rules file from the numbers of the scene. No position, time, checksum or address is typed. Time and distance are to scale where the picture claims it | M |
| **One thing at a time** | One element is `now` in a step. The eye never has two places to look | R |
| **Cause first** | What makes a thing happen is on screen before it happens. The step text gives the **reason**, not a description of the movement | R |
| **Continuous** | A thing that moves is seen moving, along its link, at one speed. Nothing jumps, blinks or swaps places. What does not change does not move | M, R |
| **Linked** | Two pictures of one moment (map and space-time, header and table, window and curve) change in the same step | R |
| **At rest it teaches** | Any single step, paused or printed, makes sense. With reduced motion nothing is lost | R |
| **The reader's hands** | They can change the numbers or the case that matter, and it is worked out again. A figure that shows only our case needs a reason | R |
| **The failure too** | Where a rule exists to prevent something, the figure shows what happens without it | R |
| **Readable** | Nothing under 11 px, nothing cut, nothing over anything else, at 360 px and 1280 px, light and dark. Colour is never the only sign | M, R |
| **Calm** | The figure grammar: ink, one accent, layer colours only on headers. No glow, no bounce, no decoration | R |
| **Smooth** | 60 frames a second on a mid-range phone: only `transform` and `opacity` move, at most about 150 shapes on the stage. Nothing runs off screen | R |

### Big scenes

Each topic has at least one **big scene**: the whole topic as one connected story, in the course's network, that a student can play through,
pause, step, change, and open at any act.

- It is **a chain of acts, each 3 to 9 steps** (the build refuses more than 14). One act, one idea, a name of at most 28 characters.
- Each act opens with the question it answers and ends with what the student can now do.
- The same machines, packets and numbers run through all acts. A number found in one act is used in a later one.
- An act is a normal figure and is shown alone in its lesson. The whole scene is shown once in the topic, in the lesson the topic chooses.
- It uses the full width of the page and has full screen. On a phone the leading panel comes first and the others stand under it.
- **It is loaded act by act**: an act's code and data arrive when it is opened.

The finale (`whole-network`) follows the same rules and is made of acts from every topic.

### Before you call a scene finished

Watch it once as a student who knows nothing, at 1×, without touching it. Then answer in writing, in your report: What is the first moment
you did not understand? Where did two things move? Which step could be cut? Repair these before you go on.

## 3. What else this subject needs

- **Real values.** Ports, flags, field sizes, timers and message names are the real ones, checked against the RFC. What is simplified is said
  in one line ("real hosts start with a window of 10; exam questions start with 1").
- **Say what the question's words settle.** Is the acknowledgement's transmission time negligible? Is the propagation one way or round trip? Is
  1 KB 1000 or 1024? The category says what to assume and which words change it.
- **Protocols are shown as messages**: who sends what to whom, why, what each side now knows, what happens if it is lost.
- Diagrams of headers show **the machine that reads each field**, not only its width.

## 4. Facts that books and notes get wrong

- Efficiency of Stop-and-Wait is `1 / (1 + 2a)` only when acknowledgement and processing times are negligible.
- Go-Back-N allows a window of 2^k − 1, Selective Repeat 2^(k−1). Neither is 2^k.
- A router never puts fragments together; only the destination does.
- A switch does not split a broadcast domain, and does not change addresses.
- Slow start doubles **per round trip**. Per acknowledgement it adds one segment.
- `listen` without `accept` is enough for a client's `connect` to succeed.
- Three duplicate acknowledgements are the same acknowledgement four times.
- NAT changes ports too, and must compute the transport checksum again, not only the IP one.

If a sentence begins with "every", "always" or "never", its proof or its search for a counterexample is in your check script.

## 5. Before you report a chapter

```bash
python3 scripts/gate-notes/run_checks.py cn
node scripts/gate-notes/toc-benchmark.mjs cn NN
npm run notes:build -- --drafts
node --test tests/network-*.test.js
cd client && npx tsc -b && npx oxlint src
```

Then the list of `toc/BENCHMARK.md` §8, and §2 of this page for every figure.
