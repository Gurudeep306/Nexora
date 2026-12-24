## Intuition
The running median keeps a max-heap `lo` of the smaller half and a min-heap `hi` of the larger half. In a window, values also *leave*, and a heap cannot delete from the middle. So use lazy deletion: record the leaving value in a "to delete" count, keep the **true** sizes of both halves by hand, and only physically pop a deleted value when it reaches a top.

## Approach
Keep lo, hi, a map `dead`, and the live sizes nlo, nhi, with nlo = ⌈k/2⌉ after balancing; the answer is top(lo).
- `prune(h)`: while the top of h has a pending deletion, decrement it and pop.
- `add(x)`: into lo if lo is empty or x ≤ top(lo) (nlo += 1), else into hi (nhi += 1).
- `remove(x)`: dead[x] += 1. If lo is not empty and x ≤ top(lo), the copy counts as lo's: nlo −= 1, and prune(lo) if x is its top. Otherwise nhi −= 1, and prune(hi) if x is its top.
- `balance`: while nlo > nhi + 1, move top(lo) to hi, then prune(lo); while nlo < nhi, move top(hi) to lo, then prune(hi).

Slide: for each new index i ≥ k, add(a[i]), remove(a[i − k]), balance, record top(lo).

## Why it works
Invariants: both tops are live (every operation that could expose a dead top prunes it); each heap's contents minus its pending deletions are exactly its live half; every live value in lo ≤ every live value in hi; and after balancing nlo = ⌈k/2⌉. Then top(lo) is the largest of the ⌈k/2⌉ smallest values, the lower median. Deciding a removed value's side with x ≤ top(lo) is right because live values in hi are ≥ top(lo), and copies equal to top(lo) are interchangeable.

## Complexity
Every value is pushed and popped O(1) times overall: O(n log n) time, O(n) memory.

## Pitfalls
- Track the live sizes yourself: the heap lengths include dead entries.
- Balance with loops: one add and one remove can shift the sizes by 2.
- Prune after every move across, or a dead value can be moved and counted as live.
- Two ordered multisets (C++ `multiset`) are a simpler alternative where available.
