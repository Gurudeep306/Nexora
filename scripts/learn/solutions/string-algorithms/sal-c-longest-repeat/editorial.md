## Intuition
If some piece of length $L$ occurs twice, so does a piece of length $L - 1$ (drop its last letter from both occurrences). So "is there a repeat of length $L$?" is **monotone** in $L$: yes up to the answer, no after it. That calls for binary search on $L$, and each check ("does any window of length $L$ appear twice?") is a hashing job.

## Approach
1. Prefix hashes with two moduli, so any window's key costs $O(1)$.
2. `check(L)`: collect the keys of all $n - L + 1$ windows of length $L$ and look for a duplicate (sort, or a hash set).
3. Binary search the largest $L$ in $[0, n-1]$ with `check(L)` true ($L = 0$ is always true).

Example `banana`: `check(3)` finds `ana` twice; `check(4)` finds `bana, anan, nana`, all different. The answer is 3.

A suffix array solves it too: the answer is the largest value in the LCP array (lesson "Suffix arrays").

## Why it works
Monotonicity makes the binary search correct. Within a check, equal windows have equal keys, so a real repeat is always found; a false repeat needs a double collision, which is vanishingly unlikely for these sizes.

## Complexity
$O(n \log n)$ with a hash set per check ($O(n \log^2 n)$ with sorting), $O(n)$ memory.

## Pitfalls
- The two occurrences may overlap (`aaa` has `aa` twice); the method allows that naturally.
- Search over $[0, n-1]$: a piece of length $n$ cannot occur twice.
