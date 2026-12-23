## Intuition
In open addressing a deleted slot cannot simply become empty: searches stop at empty slots, so a key stored further along the probe path would become invisible. A **tombstone** marks "deleted, keep looking". Inserts may reuse it.

## Approach
Store each slot as EMPTY, TOMB or a key. One search routine serves every operation. It walks p = k mod m, k mod m + 1, … for at most m slots and returns:
- where k is (or "not found"),
- the first tombstone it passed (for inserts),
- the slot where it stopped, and how many slots it visited.

Then:
- `I k`: if not found, write k into the first tombstone if there was one, else into the empty slot where the search stopped.
- `D k`: if found, write TOMB there.
- `S k`: print FOUND or ABSENT and the probe count.

In the sample: 10, 21, 32 fill slots 10, 0, 1. `D 21` makes slot 0 a tombstone, yet `S 32` still finds 32 after 3 probes. `I 43` reuses slot 0.

## Why it works
Invariant: every stored key k sits on its own probe path, and every slot between k mod m and k's slot is non-empty (a key or a tombstone). Inserts keep it (they write at or before the first empty slot); deletes keep it (a tombstone is non-empty). So a search that stops at an empty slot has seen every slot where k could be.

## Complexity
O(m) per operation in the worst case, O(q · m) ≤ 2·10⁶ steps here.

## Pitfalls
- A tombstone must not stop a search.
- An insert must first make sure k is absent (searching to the end), and only then reuse the **first** tombstone, otherwise a key could be stored twice.
- Count probes as slots visited, including the slot where the search stops.
