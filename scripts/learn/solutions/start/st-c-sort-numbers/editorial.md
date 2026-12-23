## Intuition
Sorting is a solved problem: every language ships an $O(n \log n)$ sort. Learn to call it correctly.

## Approach
Read the values into an array, sort ascending, print them separated by spaces. `42 7 19 3 25 11` → `3 7 11 19 25 42`.

## Why it works
The library sorts are proven correct and take $O(n \log n)$ comparisons.

## Complexity
$O(n \log n)$ time, $O(n)$ space.

## Pitfalls
- JavaScript's `sort()` without a compare function sorts as text: `[10, 9, 1]` becomes `[1, 10, 9]`. Pass `(x, y) => x - y`.
- C's `qsort` compare function: return `(x > y) - (x < y)`, not `x - y`, which can overflow.
- Build the output in one string; printing values one by one is slow in Java and Python.
