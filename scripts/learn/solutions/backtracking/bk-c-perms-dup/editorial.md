## Intuition
Treat equal numbers as a queue: a copy may be placed only after the copy before it is already placed. Then the copies always appear in one fixed order, so each distinct arrangement is built once.

## Approach
Sort. Same search as "All orders", plus the rule: skip i when `i > 0 and a[i] == a[i − 1] and not used[i − 1]`. Collect lines to print the count first.

## Why it works
Among equal values, the rule forces copy 1 to be placed before copy 2, copy 2 before copy 3, and so on. Any distinct arrangement fixes where the values go; assigning the copies left to right in that one order is the only way the rule allows, so it is produced exactly once. Trying smaller values first still gives dictionary order.

## Complexity
$O(\text{answers} \cdot n^2)$ time at most, $O(n)$ space. With 8 numbers there are at most 20160 distinct arrangements (here at most 7 values differ).

## Pitfalls
- `!used[i − 1]` (not `used[i − 1]`) is the version that keeps copies in order; the other version also works but explores more dead branches.
