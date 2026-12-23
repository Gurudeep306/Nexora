## Intuition
Same loop form as "All non-empty subsets", plus one rule: inside one loop, skip a value equal to the one just tried. Starting a branch with a second copy would rebuild what the first copy's branch already built.

## Approach
Sort. `go(start)`: print the current list if non-empty. For i from start: if `i > start and a[i] == a[i − 1]`, continue. Otherwise append, recurse with i + 1, remove. Collect lines to print the count first.

## Why it works
Group equal values into runs. Because of the rule, a run is entered only at its first unused copy, so a subset always takes a **prefix** of each run: the first copy, the first two, and so on. Each distinct multiset therefore has exactly one path, and every distinct multiset is reached (take the needed number of copies, one level each). Order is dictionary order for the same reason as without repeats.

## Complexity
$O(n \log n + \text{answers} \cdot n)$ time; answers = $\prod (r_i + 1) − 1$ over the run lengths $r_i$.

## Pitfalls
- The rule is `i > start`, not `i > 0`, or subsets with two equal values are lost.
