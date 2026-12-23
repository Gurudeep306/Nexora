# OS errata: PYQ keys and solutions that disagree with our re-derivation

Recorded per `docs/gate/notes-pipeline/README.md` §1.5. `src/gate/questions.json`
is never edited here; disagreements go through `src/gate/fixes` separately.

## Chapter 4 (deadlock)

- **cse-2006-cs-66** (stored key B, `needsReview: true`): with all $m$ units held and
  exactly two processes $p, q$ whose remaining request is 0, the precise
  necessary-and-sufficient condition for safety is $x_p + x_q \ge \min_k y_k$ (after
  $p, q$ finish, some other process's need must fit). The stored key B,
  $x_p + x_q \ge \max_k y_k$, is the stronger sufficient condition that guarantees
  every remaining process can finish one by one; it is what the options intend by
  "guarantee", but strictly it is not necessary (a state with
  $x_p+x_q = 1$, $y = (1, 5)$ is safe while $1 < 5$). Re-derived in
  `content/gate-notes/_checks/os/ch4_l02_bankers-algorithm.py`; the stored key B is
  kept, the question's "necessary condition to guarantee" wording is imprecise.
  Covered in lesson `bankers-algorithm` (derivation `xpxq`, example `ex-xpxq-necessary`).

## Chapter 5 (memory management)

- **cse-1994-a-21** (key corrected from C to B, `needsReview: true`): option C is missing a word
  in the source ("longer than the […] of a computer"). Read with "address space"
  (as in option B), C is false — virtual memory extends physical memory, never the
  virtual address space. Option B ("Overlaying is used to run a program which is
  longer than the address space of a computer") is true as printed: overlaid
  modules share the same addresses at different times, so the whole program can
  exceed the address space. The stored key and the solution in
  `src/gate/solutions/cse-1994.json` now both say B (flagged for review, since other published answers differ). Our derivation agrees with B:
  overlays are not bounded by the address width; virtual memory is. Covered in
  lesson `segmentation` (example ex-overlay-3).

- **it-2007-cs-58** (stored key A, 0.194): The model
  `EMAT = (1-p)·1 + p·(100 + p·300) = 3` gives `300p² + 99p − 2 = 0`, whose root in
  [0,1] is `p ≈ 0.0191`. No option equals that; the printed option A `0.194` is a
  decimal misprint of `0.0194` (the closest option, and the official key). Re-derived
  in `content/gate-notes/_checks/os/ch5_l04_tlb.py`; the stored key A is kept.

## Chapter 6 (virtual memory)

- **it-2007-cs-12** (stored key C = "7", `needsReview: true`): re-derived fault count
  is **8** (option D). With 100 bytes per page and one page in memory, the trace
  0100, 0200, 0430, 0499, 0510, 0530, 0560, 0120, 0220, 0240, 0260, 0320, 0410 gives
  pages 1, 2, 4, 4, 5, 5, 5, 1, 2, 2, 2, 3, 4 — every change faults, and the last
  address 0410 (page 4) faults again: faults on pages 1, 2, 4, 5, 1, 2, 3, 4 = **8**.
  Re-derived in `content/gate-notes/_checks/os/ch6_l01_demand-paging.py` and walked
  through in scene `os-demand-paging-pyq-it07`; the stored key C is kept untouched
  in `src/gate/questions.json`.

- **cse-1991-a-3-iii** (stored key `['A']` = "the length of MAR" only,
  `needsReview: true`): the standard textbooks (Silberschatz OSC 10e ch. 9) name
  **two** limits on the virtual address space: the addressing scheme (MAR/address
  lines) **and** the available secondary storage (swap space). The re-derivation
  supports options A and B together; the stored key lists A only. Kept as stored;
  flagged here for review through `src/gate/fixes`.

## Chapter 7 (files, disks and I/O)

- **it-2005-cs-17** (stored key B, `needsReview: true`): the question assumes
  `ln -s file1 file2` creates the link under the name `file2`, replacing the existing
  entry (so friends/courses are lost and the key is B, "(II) and (III) only"). Our
  re-derivation under that exam model agrees with B
  (`content/gate-notes/_checks/os/oslib_c7_01.py` LinkFS). Note for real Linux: current
  GNU coreutils `ln -s` refuses to overwrite an existing name unless `-f` is given, so a
  literal run today loses nothing; the exam's overwrite model is the intended reading.
  The stored key B is kept.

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

- **cse-1994-b-49-a** (stored edge list, `needsReview: true`): re-derived in
  `content/gate-notes/_checks/os/ch3_l05_precedence-graphs.py`. The stored list
  (S1→S3, S2→S3, S3→S4, S3→S6, S2→S4, S4→S5, S4→S6, S5→S6) mixes covering edges with
  transitive ones (S2→S4 via S2→S3→S4, S4→S6 via S4→S5→S6) and omits the loop-back
  edge S5→S3 that the `goto` after S5 really creates. Our transitive reduction of the
  stored set is S1→S3, S2→S3, S3→S4, S4→S5, S5→S6, which is exactly the edge set of the
  part-(b) answer `parbegin S1; S2 parend; S3; S4; S5; S6` — so the stored answers of (a)
  and (b) agree under the transitive-reduction reading for one pass; a faithful graph of
  the loop also contains the cycle S3→S4→S5→S3, which parbegin/parend alone cannot
  express. Stored key kept; covered in lesson `precedence-graphs` (scene
  `os-precedence-graphs-pyq-1994`, example `ex-pg-1994-loop`).

- **cse-1996-b-69** (stored key: S1→S3, S2→S3, S3→S5, S4→S5): re-derived by exploring all
  32 schedules in `ch3_l05_precedence-graphs.py` (`oslib_c3_05.forkjoin_edges`) under the
  question's literal join semantics (decrement; terminate the caller if the new value is
  not 0; continue if it is 0 — of k joiners of a counter initialised to k only the last
  survives). The derived happens-before edges reduce exactly to the stored key — CONFIRMED.
  Note for readers: some books phrase join as a countdown latch ("block until 0"); under
  that reading the same program would let every joiner continue, which does not match the
  official key — GATE's convention is the terminate-if-nonzero reading used here.

## Chapter 7 (files, disks and I/O)

- **cse-2001-b-68-a** (stored key "12 ms (60 tracks: 25→45→5)"): the question calls the
  algorithm "elevator" (SCAN) with the head at 25 moving up over requests 32, 7, 45, 5, 10 on
  tracks 0–99. A strict SCAN sweeps to the physical end 99 and back, giving
  (99−25) + (99−5) = 168 tracks = 33.6 ms; the stored key reverses at the last request in the
  direction (45) — the LOOK reading — giving 60 tracks = 12 ms. Re-derived both ways in
  `content/gate-notes/_checks/os/ch7_l03_disk-scheduling.py` (`oslib_c7_03.pyq2001_68`);
  the stored key is kept (it is the official one), and the lesson `disk-scheduling`
  (example `ex-scan-1`, scene `os-disk-scheduling-pyq2001`, note `look-naming`) states the
  convention explicitly. Related: **cse-2015-1-cs-30** (stored key 10) is consistent only
  with the sweep ending at cylinder 100 as the question words it ("moves towards 100"):
  SCAN = (100−50) + (100−10) = 140 vs SSTF 130, difference 10; a sweep stopping at the last
  track 99 would give 138 − 130 = 8, so the question's named end must be used.
## Chapter 3 (synchronisation)

- **cse-2018-cs-40** (stored key C, kept): the question prints "empty, full and
  mutex … respective initial values of 0, N and 1" while its descriptions of
  empty/full are swapped ("empty denotes the number of available slots … for the
  consumer to read from"). Read literally, the names+values (empty = 0, full = N)
  are consistent and only option C (P: full, Q: empty, R: empty, S: full) works;
  re-derived by exhaustive interleaving in
  `content/gate-notes/_checks/os/ch3_l04_classic-problems-and-monitors.py`.
  Covered in lesson `classic-problems-and-monitors` (scene
  `os-classic-problems-and-monitors-pyq18`).
