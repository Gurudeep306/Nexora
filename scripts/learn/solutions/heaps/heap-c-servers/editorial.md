## Intuition
Servers move between two states. Free servers are chosen by (weight, index); busy servers matter only by when they become free. So keep two heaps: `free` ordered by (weight, index) and `busy` ordered by (free time, weight, index). Each task moves one server from free to busy, and the clock decides who moves back.

## Approach
For task j with duration d, at time t = j:
1. Move every busy server with free time ≤ t back to `free`.
2. If `free` is empty, set t to the earliest free time in `busy` and move every server freeing at exactly that time.
3. Pop the best free server i, output it, and push (t + d, w<sub>i</sub>, i) into `busy`.

## Why it works
After step 1 or 2, `free` holds exactly the servers available at the moment the task is assigned, so its minimum is the server the rule asks for. Tasks are assigned in order and each one at the earliest possible time (its arrival, or the first moment a server frees), which is what the statement describes; a waiting task makes later tasks wait too, because they are handled after it.

## Complexity
O((n + m) log n). O(n) memory.

## Pitfalls
- Free times reach about 2·10⁵ · 2·10⁵ = 4·10¹⁰: 64-bit.
- When jumping the clock, release *all* servers that free at that time, not just one: the choice among them follows (weight, index).
- A waiting task starts at the jumped time, so its server's free time is that time plus its duration, not j + d.
