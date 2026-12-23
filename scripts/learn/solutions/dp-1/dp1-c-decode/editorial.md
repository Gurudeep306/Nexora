## Intuition
Read the digits from the left and look at the last letter. It was either the last digit alone (allowed if it is not 0) or the last two digits together (allowed if they form 10 … 26). So `ways[i]` for the first i digits adds those two cases.

## Approach
`ways[0] = 1`, `ways[1] = 1` if the first digit is not 0, else 0. For i ≥ 2:
- if `s[i − 1] ≠ '0'`, add `ways[i − 1]`;
- if `s[i − 2..i − 1]` is between 10 and 26, add `ways[i − 2]`.
Keep two variables; take the remainder each step.

"226": ways = 1, 1, 2, 3.

## Why it works
Every reading has a unique last letter of one or two digits, and the rest is a reading of a shorter prefix. A piece starting with 0 is never a letter, which is exactly what the two tests exclude. So the two cases count every reading once.

## Complexity
$O(n)$ time, $O(1)$ memory.

## Pitfalls
- "06" is not a letter: a two-digit piece must start with 1 or 2 (and be ≤ 26).
- A 0 that cannot join the digit before it ("30", "00") makes the answer 0 from then on.
