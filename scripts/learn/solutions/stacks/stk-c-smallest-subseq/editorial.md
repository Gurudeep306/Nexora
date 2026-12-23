## Intuition
This is *Remove k digits* with two extra rules: each letter is kept exactly once, and a letter may only be thrown away if another copy of it comes later. Build the answer on a stack and pop a bigger letter when a smaller one arrives, but only if the bigger one can be picked up again later.

## Approach
Record the last index of every letter. For each `c` at `i`: skip it if already on the stack. Otherwise, while the top is bigger than `c` and appears again after `i`, pop it (and mark it unused). Push `c`.

## Why it works
Putting a smaller letter earlier always gives a smaller word, as long as every letter can still be included. A popped letter has a later copy, so it will be pushed again. A letter whose last copy is now cannot be popped, which keeps every letter in the answer.

## Complexity
$O(n)$ time, $O(\Sigma)$ memory for the stack and the "used" marks.

## Pitfalls
- Forgetting to skip letters already on the stack: duplicates appear.
- Popping a letter that never appears again: it is lost forever.
