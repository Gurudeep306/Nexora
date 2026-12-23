## Intuition
Sorting numbers by size fails (`9` must come before `34`), and sorting as plain strings fails too (`3` must come before `30`, since 330 > 303). Compare two pieces by what they actually produce: put a before b when **a + b > b + a** as strings.

## Approach
Turn the numbers into strings, sort with that comparison, join. If the result starts with `0`, every number was 0: print `0`.

Example 3, 30, 34, 5, 9 → 9, 5, 34, 3, 30 → `9534330`.

## Why it works
The comparison is transitive (a+b > b+a and b+c > c+b imply a+c > c+a; think of each string as the repeating decimal 0.aaa…), so sorting with it is consistent. Exchange: if two neighbours were in the wrong order, swapping them makes the joined string larger at that spot and leaves the rest unchanged. So the sorted order has no improving swap and is the largest.

## Complexity
$O(n \log n)$ comparisons, each $O(L)$ with L ≤ 10 digits.

## Pitfalls
- All zeros: `000` must print `0`.
- Use a comparator that returns a consistent sign (not just a boolean in languages that need −1/0/1).
