## Intuition
Replay the log in time order. Each friendship may merge two groups; keep a count of groups. The first time the count reaches 1, that moment is the answer.

## Approach
Sort the log by time. Start with n groups. For each entry `t a b`, union a and b; if they were in different groups, the count drops by one. When it reaches 1, print t and stop. If n = 1, print 0 before reading anything else; if the log ends with more than one group, print -1.

## Why it works
After processing every entry with time ≤ t, the union-find groups are exactly the friend groups at time t. The count is non-increasing over time, so the first entry that makes it 1 gives the earliest such time.

## Complexity
$O(m \log m + (n + m)\,\alpha(n))$ time, $O(n + m)$ memory.

## Pitfalls
- The log is not sorted: sort it first.
- A line with a = b changes nothing.
- n = 1 is connected from the start: print 0.
