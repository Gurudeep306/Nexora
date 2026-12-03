# OS errata: PYQ keys and solutions that disagree with our re-derivation

Recorded per `docs/gate/notes-pipeline/README.md` §1.5. `src/gate/questions.json`
is never edited here; disagreements go through `src/gate/fixes` separately.

## Chapter 5 (memory management)

- **cse-1994-a-21** (stored key C, `needsReview: true`): option C is missing a word
  in the source ("longer than the […] of a computer"). Read with "address space"
  (as in option B), C is false — virtual memory extends physical memory, never the
  virtual address space. Option B ("Overlaying is used to run a program which is
  longer than the address space of a computer") is true as printed: overlaid
  modules share the same addresses at different times, so the whole program can
  exceed the address space. The verified solution in `src/gate/solutions/cse-1994.json`
  argues B (`matchesKey: false`, flagged for review). Our derivation agrees with B:
  overlays are not bounded by the address width; virtual memory is. Covered in
  lesson `segmentation` (example ex-overlay-3).

- **it-2007-cs-58** (stored key A, 0.194): The model
  `EMAT = (1-p)·1 + p·(100 + p·300) = 3` gives `300p² + 99p − 2 = 0`, whose root in
  [0,1] is `p ≈ 0.0191`. No option equals that; the printed option A `0.194` is a
  decimal misprint of `0.0194` (the closest option, and the official key). Re-derived
  in `content/gate-notes/_checks/os/ch5_l04_tlb.py`; the stored key A is kept.

## Chapter 3 (synchronisation)

- **cse-2001-b-67-a** (stored answer: "Yes, mutual exclusion is guaranteed"): our exhaustive
  enumeration of all 3432 interleavings of S1–S7 and Q1–Q7 (in
  `content/gate-notes/_checks/os/oslib_c3_02.py`, `res_me_violations`) finds interleavings where
  both processes use R1 and R2 at once — e.g. S1, Q3, S2, Q4, S3, Q1, S4, Q2, S5, Q5 — because each
  `while R busy` check and each `R := busy` set are separate statements. Mutual exclusion is NOT
  guaranteed; the correct answer to part (a) is "No". Part (c) (Q1↔Q3, Q2↔Q4 exchanged) also violates
  ME but cannot deadlock, matching the stored answer for (c). Re-derived in
  `ch3_l02_peterson-and-locks.py`.

- **cse-2015-3-cs-10** (stored key A): the stored question text renders the critical section INSIDE the
  `while (varQ == true) { ... }` braces, under which option A ("prevents deadlock but fails mutual
  exclusion") would follow. The official GATE 2015 paper has no braces — the CS follows the spin — and
  the official key is B ("guarantees mutual exclusion but fails to prevent deadlock"). Our enumeration
  of the paper's construct (lock-2 flags, `oslib_c3_02.py`) confirms: ME holds in every interleaving and
  a both-spinning deadlock state is reachable. The stored key A is kept; the brace rendering is the
  discrepancy. Re-derived in `ch3_l02_peterson-and-locks.py`.
