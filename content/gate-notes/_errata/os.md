# Errata — Operating Systems notes

Legend: E = one source's error, X = sources disagree, B = question-bank note.
Every entry was re-derived by the check script named in it. `src/gate/questions.json`
is never edited; disputed keys are reported here and in the lesson writer's report.

## Chapter 5 — memory management

- **B — it-2007-cs-58 (IT 2007 Q58), stored answer A (0.194).** The model
  `EMAT = (1-p)·1 + p·(100 + p·300) = 3` gives `300p² + 99p − 2 = 0`, whose root in
  [0,1] is `p ≈ 0.0191`. No option equals that; the printed option A `0.194` is a
  decimal misprint of `0.0194` (the closest option, and the official key). Re-derived
  in `content/gate-notes/_checks/os/ch5_l04_tlb.py`; the stored key A is kept.
