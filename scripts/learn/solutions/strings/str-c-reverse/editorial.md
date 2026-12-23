## Intuition
Swap the first and last characters, then the second and second-to-last, moving two pointers toward the middle.

## Approach
Copy the string into a character array (in Java, Python and JavaScript strings cannot change). `i = 0`, `j = n − 1`; while `i < j`, swap `a[i]` and `a[j]`, then move both inward.

## Why it works
Everything outside `[i, j]` is already in its reversed place; each swap places two more characters. When the pointers meet, at most one character is left, and it is its own mirror.

## Complexity
Time $O(n)$ with $\lfloor n/2 \rfloor$ swaps, space $O(n)$ for the copy (or $O(1)$ where strings are mutable, as in C and C++).

## Pitfalls
- Building the answer with `answer = c + answer` in a loop copies the string each time: $O(n^2)$.
