## Intuition
Store each value in its own slot, `vals[id]`. A pointer marks the first id not yet released. After each arrival, walk the pointer forward while the slot under it is filled.

## Approach
- `vals[1..n]` all empty, `ptr = 1`.
- On `id value`: set `vals[id] = value`. Then, while `ptr ≤ n` and `vals[ptr]` is filled, add it to this answer and move `ptr` on.
- Print the collected values, or `-`.

## Why it works
Everything before `ptr` has been released, and `vals[ptr]` is empty after each answer, so a value can only be released when every smaller id has already arrived. That is exactly the ordered stream.

## Complexity
The pointer moves at most n times in total, so all k arrivals take $O(n + k)$ time. $O(n)$ memory.

## Pitfalls
- Most arrivals release nothing: print `-`, not an empty line.
- The pointer only moves forward; never restart the scan from id 1 (that is $O(n^2)$).
