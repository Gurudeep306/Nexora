## Intuition
To decide whether the next letter is allowed, you only need two facts about the record so far: how many A it has (0 or 1) and how many L it ends with (0, 1 or 2). That is 2 × 3 = 6 states. Count the records in each state, day by day.

## Approach
`cnt[a][l]`, starting with `cnt[0][0] = 1` (the empty record). For each day:
- **P**: any state → `[a][0]`;
- **A**: states with a = 0 → `[1][0]`;
- **L**: `[a][l]` → `[a][l + 1]` when l < 2.

After n days, print the sum of all six counts, mod M.

n = 2: 8 good records (all 9 except AA).

## Why it works
Each good record of length d + 1 is a good record of length d plus one allowed letter, and whether a letter is allowed depends only on the state. The new state is determined by the old state and the letter, so every record is counted exactly once in exactly one state.

## Complexity
$O(n)$ time, $O(1)$ memory. (A 6 × 6 matrix power would give $O(\log n)$.)

## Pitfalls
- A resets the run of L to 0, and so does P.
- "Fewer than 2 A" means at most one A in the **whole** record, not in a row.
