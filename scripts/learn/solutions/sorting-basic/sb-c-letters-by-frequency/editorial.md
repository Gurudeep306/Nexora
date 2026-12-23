## Intuition
Only 26 letters exist. Count each one and note where it first appears; then sort the letters by (higher count, earlier first appearance) and write each letter count times.

## Approach
cnt[c] and first[c] in one pass over s. Sort the letters present by (−cnt, first). Output each letter repeated cnt times.

A stable sort shows the idea best: list the letters in order of first appearance, then stable-sort by count, descending; ties keep the first-appearance order.

For banana: a (3), n (2), b (1), so aaannb. For tree: e (2), then t and r (1 each, t first): eetr.

## Why it works
The key (−cnt, first) is distinct for different letters (first appearances differ), so it fixes one order of the letters, which is exactly the rule in the statement.

## Complexity
O(n + 26 log 26) time, O(1) extra memory besides the output.

## Pitfalls
- Ties go by first appearance, not by alphabet.
