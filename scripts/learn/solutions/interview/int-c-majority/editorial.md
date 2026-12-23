## Intuition
A count per candidate needs a map. With O(1) memory, think of votes cancelling: pair each vote for the winner against a vote for someone else. A true majority has more votes than everyone else together, so it survives the cancelling.

## Approach
Boyer–Moore voting: keep a `candidate` and a `count`. For each vote: if `count == 0`, the vote becomes the candidate; then `count += 1` if it matches the candidate, else `count −= 1`. That gives the only possible winner. A second pass counts its votes and prints it if it has more than n/2, otherwise `-1`.

Example: `2 2 1 1 1 2 2`: the candidate ends as 2 with 4 votes of 7 → 2.

## Why it works
Each decrement cancels one vote for the candidate against one vote for someone else. If some value has more than n/2 votes, the others cannot cancel all of them, so it is the candidate at the end. The first pass only finds the one possible winner: when nobody has a majority, the candidate is meaningless, which is why the second pass checks.

## Complexity
O(n) time, O(1) extra memory.

## Pitfalls
- Skipping the check pass: `1 2 3` leaves candidate 3, but nobody won.
- "More than half" is strict: 2 of 4 is not a majority.
