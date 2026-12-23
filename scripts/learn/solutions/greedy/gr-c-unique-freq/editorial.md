## Intuition
Only the counts matter. Two letters with the same count clash, so one of them must shrink to a count not yet used (or to 0, which means the letter disappears). Process the biggest counts first and push each one down to the nearest free value.

## Approach
Count letters, sort the counts from large to small. Keep a set of used counts. For each count `f`: while `f > 0` and `f` is used, decrease it (one deletion each). If `f > 0`, mark it used.

Example `aaabbbcc`: counts 3, 3, 2 → 3 stays; the second 3 drops to 2… taken, so 1 (2 deletions); 2 stays. Answer 2.

## Why it works
Deleting only lowers counts, and a letter's final count is some value ≤ its original. Processing the largest counts first and giving each the largest free value ≤ itself never takes a value a smaller count would need more: any value it takes is ≥ every smaller count's range limit or equal to an option that those counts would push past anyway. A standard exchange shows the total of chosen values is maximised, so deletions (original total − chosen total) are minimised.

## Complexity
At most 26 letters, each count drops at most 26 times past used values: $O(n + 26^2)$.

## Pitfalls
- A count may drop all the way to 0; 0 can repeat (deleted letters do not clash).
- Count only letters that appear.
