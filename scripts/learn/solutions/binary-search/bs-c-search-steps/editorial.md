## Intuition
This is the standard closed-range binary search with a log: record every mid before comparing it. Tracing by hand like this is how interviewers check that you really know where lo, hi and mid go.

## Approach
For each query: lo = 0, hi = n − 1. While lo ≤ hi, compute mid = ⌊(lo + hi) / 2⌋ and record it. Stop if a[mid] = x; otherwise set lo = mid + 1 when a[mid] < x, or hi = mid − 1 when a[mid] > x. Print the recorded mids.

For 2 5 8 12 16 23 38 56 72 91 and x = 23 the mids are 4 7 5. For x = 3: 4 1 0, and the search ends without finding it.

## Why it works
It is exactly the search from the lesson. Each step either stops or shrinks [lo, hi], so the log has at most ⌊log₂ n⌋ + 1 entries.

## Complexity
O(log n) per query, so O(q log n) in total, and the output is at most q · 18 numbers. O(1) extra memory.

## Pitfalls
- Use the floor of (lo + hi) / 2 exactly as stated; rounding up changes the trace.
- Record mid before the comparison, including the final one that finds x.
