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

## Chapter 4 (deadlock)

- **cse-2015-2-cs-23** (stored key D, `needsReview: true`): with 6 identical resources and each
  process requesting at most 2, a deadlocked allocation needs every process to hold 1 and want 1
  more with nothing free, i.e. N·(2−1) ≥ 6, so N ≥ 6. Under that standard reading NONE of the printed
  options (N = 1, 2, 3, 4) can deadlock; the key D (largest N) is not derivable from the formula and
  the stored solution itself notes this. Re-derived in
  `content/gate-notes/_checks/os/ch4_l01_deadlock-conditions.py` (asserts `deadlock_possible(6, n, 2)`
  is false for n = 1..4 and true for n = 6); the stored key D is kept and the question is embedded in
  lesson `deadlock` with the derivation shown. The question is defective as printed (likely intended
  fewer resources or "at most 2 per request" rather than per process).

- **cse-2006-cs-66** (stored key B, `needsReview: true`): re-derived and CONFIRMED. With all m
  instances held and exactly two processes p, q having y = 0, the state is safe (reduction clears
  everyone) if and only if x_p + x_q ≥ max_{k≠p,q} y_k — verified by brute force over all states with
  m ≤ 8 in `oslib_c4_01._self_test` and asserted in
  `content/gate-notes/_checks/os/ch4_l01_deadlock-conditions.py`. Key B is correct; only the wording
  "necessary condition" is loose (the condition is also sufficient for safety here).
