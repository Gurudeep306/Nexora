## Intuition
Only 26 letters can appear. Count them in one pass, then the "sort" is over 26 letters, not over the whole word: order the letters by count (more first) and alphabetically on ties, and write each one as many times as it appears.

## Approach
cnt[c] for each letter. Make the list of letters with cnt > 0 and sort it by (−cnt, letter). Output each letter repeated cnt times.

For cccaaab: c and a both appear 3 times (a comes first alphabetically), b once. Output aaacccb.

## Why it works
All copies of a letter are written together, and letters come in the required order. The output is a rearrangement because every letter is written exactly cnt times.

## Complexity
O(n + 26 log 26) = O(n) time, O(26) extra memory.

## Pitfalls
- Ties go alphabetically: "tree" becomes "eert" (e twice, then r before t).
- Build the output with a string builder, not repeated string concatenation in a loop.
