## Intuition
"The longest run among the first i numbers" loses the information we need, the last value of that run. So define `len[i]` = the length of the longest strictly increasing subsequence that **ends at a[i]**. Then a[i] can follow any earlier a[j] < a[i], and should follow the one with the longest run.

## Approach
For i = 0 … n − 1: `len[i] = 1 + max(len[j])` over j < i with a[j] < a[i] (just 1 if none). The answer is the **largest** len[i], because the best run may end anywhere.

10 9 2 5 3 7 101 18: len = 1 1 1 2 2 3 4 4. Answer 4 (2 5 7 101).

## Why it works
Take a longest run ending at a[i]; drop a[i]. What remains is an increasing run ending at some a[j] < a[i] with j < i, and it must be a longest one ending there, or the whole run could be lengthened. So len[i] is exact, and every run ends at some index.

## Complexity
$O(n^2)$ time, $O(n)$ memory: about $3 \cdot 10^6$ steps for n = 2500. The next problem does it in $O(n \log n)$.

## Pitfalls
- The answer is max(len), not len[n − 1].
- Strictly increasing: equal numbers do not extend a run (`a[j] < a[i]`, not `≤`).
