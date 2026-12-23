## Intuition
Two rules from earlier lessons combine here. Each number is used at most once, so recurse with i + 1. Numbers repeat, so inside one loop skip a value equal to the one just tried, or the same multiset is built from different copies.

## Approach
Sort. `go(start, left)`: if `left == 0`, save. For i from start: break if `a[i] > left`; skip if `i > start and a[i] == a[i − 1]`; append, recurse with `(i + 1, left − a[i])`, pop. Print the count and the lists, or 0.

## Why it works
As in "Subsets without repeats", the skip rule makes every multiset take the first copies of each value, so each distinct multiset has exactly one path. Recursing with i + 1 uses every position at most once. The break is safe because the array is sorted and positive.

## Complexity
Bounded by the number of distinct sub-multisets with sum ≤ T; small for T ≤ 30. Sorting is $O(n \log n)$.

## Pitfalls
- `i > start`, not `i > 0`: two equal numbers in one answer (1 1 6) must stay possible.
- Break, not continue, when a number is too big.
