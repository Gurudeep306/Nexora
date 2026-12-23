## Intuition
Find each maximal run of equal letters with two pointers: `i` at the start of a run, `j` walking until the letter changes. The run is `s[i..j−1]`, of length `j − i`.

## Approach
While i < n: move j from i while s[j] = s[i]; write s[i], and the number j − i if it is more than 1; set i = j. Build the output in a buffer, not by repeated string concatenation in a loop.

Example: `aaabcc` → runs `aaa`, `b`, `cc` → `a3bc2`.

## Why it works
Each loop iteration consumes exactly one maximal run, because j stops at the first different letter. The runs cover the string in order without overlap.

## Complexity
Both pointers only move forward: O(n) time, O(n) output.

## Pitfalls
- A run longer than 9 writes several digits (`a12`).
- In Java and JavaScript, `s += …` inside a loop can be O(n²); use a `StringBuilder` or an array.
