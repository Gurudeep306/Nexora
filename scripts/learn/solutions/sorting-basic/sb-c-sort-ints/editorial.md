## Intuition
Sorting is a solved problem: every language ships an O(n log n) sort. The skill here is calling it correctly, especially in JavaScript and C.

## Approach
Read the n values, sort them with the library sort, print them separated by spaces.

- C++: `sort(a.begin(), a.end())`.
- Java: `Arrays.sort` on an `int[]`.
- Python: `sorted(a)`.
- JavaScript: a `Float64Array` (or `Int32Array`) sorts numerically; a plain array needs `(x, y) => x - y`.
- C: `qsort` with a comparator that returns `(x > y) - (x < y)`.

## Why it works
The library sorts compare values numerically and place every value after all smaller ones, which is exactly non-decreasing order.

## Complexity
O(n log n) time, O(n) memory for the array.

## Pitfalls
- JavaScript's `sort()` with no comparator compares text: 10 comes before 9.
- A C comparator `return x - y` overflows for values near ±10⁹.
