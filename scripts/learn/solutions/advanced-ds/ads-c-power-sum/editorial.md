## Intuition
The power changes by a simple amount when one copy enters or leaves: if x appears k times, its part is k²·x, and with one more copy it becomes (k + 1)²·x, a change of (2k + 1)·x. So a sliding window can keep the power exactly, and Mo's order keeps the window's moves few.

## Approach
1. Values are at most 10⁶, so a count array indexed by value works without compression.
2. Sort the questions in Mo's order (block of l, then r, zig-zag in odd blocks).
3. Keep counts and `cur`:
   - add(i): `cur += (2·cnt[x] + 1)·x`, then `cnt[x]++`.
   - remove(i): `cnt[x]--`, then `cur −= (2·cnt[x] + 1)·x`.
4. Move the window to every question (grow, then shrink) and record `cur`.

Sample: the window 1 2 1 has counts {1: 2, 2: 1}: 4·1 + 1·2 = 6.

## Why it works
(k + 1)² − k² = 2k + 1. Applying that difference at each add, and the same difference with the lowered count at each remove, keeps `cur = Σ cnt[x]²·x` for the window at all times.

## Complexity
O((n + q)·√n) window moves, each O(1).

## Pitfalls
- The power reaches about (2·10⁴)²·10⁶ = 4·10¹⁴: use 64-bit integers, and in C/C++ make the multiplication 64-bit (`2LL * cnt[x] + 1`), not only the sum.
- Use the count before the change in add and after the change in remove.
