## Intuition
A string occurs at least $k$ times exactly when it is a common prefix of $k$ different suffixes. In sorted order, suffixes that share a prefix sit next to each other. So look at every run of $k$ neighbouring suffixes: the letters all of them share is the minimum LCP inside the run.

## Approach
1. If $k = 1$, the whole string occurs once: the answer is $n$.
2. Build the suffix array and the LCP array ($lcp[r]$ = common prefix of rows $r-1$ and $r$).
3. Rows $r-k+1 .. r$ share $\min(lcp[r-k+2..r])$ letters: a window of $k - 1$ LCP values.
4. Slide that window with a monotone deque and keep the largest minimum.

Example `banana`, $k = 2$: the LCP values are 1, 3, 0, 0, 2; windows of one value give a best of 3 (`ana`). With $k = 3$, windows of two values: min(1, 3) = 1 (`a`).

## Why it works
If a string $x$ occurs $k$ times, the $k$ suffixes starting with $x$ form a block of consecutive rows (all suffixes with prefix $x$ are contiguous in sorted order), and every LCP inside that block is at least $|x|$. Conversely a window whose minimum LCP is $L$ gives $k$ suffixes sharing $L$ letters, so that string occurs $k$ times. The best window is the answer.

## Complexity
$O(n \log n)$ for the suffix array, $O(n)$ for Kasai and the sliding minimum.

## Pitfalls
- $k = 1$ needs no suffixes at all: the answer is $n$, not the largest LCP.
- The window has $k - 1$ LCP values, not $k$: $k$ rows have $k - 1$ gaps between them.
- If no letter occurs $k$ times, every window minimum is 0 and the answer is 0.
