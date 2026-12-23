## Intuition
In T seconds machine i finishes ⌊T / tᵢ⌋ products, so all machines together make Σ ⌊T / tᵢ⌋, which only grows with T. Binary search the first T where this reaches p.

## Approach
Search T in [1, min(t) · p]: the fastest machine alone makes p products in that time. Use the first-true template with check(T): add ⌊T / tᵢ⌋ over the machines and succeed as soon as the total reaches p (stop the loop early to avoid overflow).

For t = 3 2 5 and p = 7: at T = 8 the machines make 2 + 4 + 1 = 7; at T = 7 they make 2 + 3 + 1 = 6. The answer is 8.

## Why it works
The product count is non-decreasing in T, so the good times form a suffix, and the upper end is good. The template returns the first good T.

## Complexity
O(n log(min t · p)): about 60 checks of O(n). O(n) memory.

## Pitfalls
- min(t) · p reaches 10¹⁸, and the sum of ⌊T / tᵢ⌋ can overflow 64 bits if added blindly: stop adding once it reaches p.
- In JavaScript, T exceeds 2⁵³, so use BigInt.
