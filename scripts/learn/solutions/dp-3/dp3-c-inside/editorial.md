## Intuition
Checking every pair is n² = 10¹⁰ steps. Instead, count how often each value appears, `F[y]`, and compute for **every** mask S the sum of `F[y]` over all y inside S. That is the "sum over subsets" (SOS) DP, and it runs in 16 · 2¹⁶ steps no matter how long the list is.

## Approach
- `F[x]` = how many times x appears in the list.
- For each bit b from 0 to 15, for each mask S that has bit b: `F[S] += F[S − bit b]`.
- Print `F[a_i]` for each list value.

In the first sample, 3 (binary 11) contains 1, 3, 2 and 0: four values.

## Why it works
After handling bits 0…b, `F[S]` holds the count of values y inside S that agree with S on every bit above b. Handling bit b adds, to masks with that bit, the values that have a 0 there instead: those are exactly the values now allowed to differ on bit b. After all 16 bits, y may differ from S anywhere it is "below" S, which is exactly y ⊆ S. Each y is added once, along the one chain that switches its missing bits off in order.

## Complexity
$O(B \cdot 2^B + n)$ with B = 16: about 10⁶ additions.

## Pitfalls
- The order of the loops matters: bits outside, masks inside. Swapping them counts some values twice.
- A value counts inside itself: x AND x = x.
- Equal values all count, so store counts, not just "present".
