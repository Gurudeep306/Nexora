## Intuition
Which of two pieces should go first? Just try both orders: put `a` before `b` when `a + b` (as strings) is larger than `b + a`. Sorting by that rule builds the largest number.

## Approach
Turn the numbers into strings. Sort with the comparator "a first if `a+b > b+a`". Join them. If the result starts with `0`, every piece was 0: print `0`.

Example `3, 30`: `330 > 303`, so 3 goes first.

## Why it works
The rule is a consistent order (it is transitive), and in any arrangement where two neighbours break the rule, swapping them makes the number larger. So the only arrangement that cannot be improved is the sorted one.

## Complexity
Time $O(n \log n)$ comparisons, each $O(L)$ with L ≤ 10 digits; space $O(nL)$.

## Pitfalls
- Sorting numerically fails (`9` must come before `34`); sorting as plain strings fails too (`3` vs `30`: plain order puts 30 first).
- `0 0 0` must print `0`, not `000`.
