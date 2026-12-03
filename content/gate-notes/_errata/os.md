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
