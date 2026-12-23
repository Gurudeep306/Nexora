## Intuition
Build the answer left to right with a stack, like "remove k digits", but with one extra rule: a letter may be popped only if it appears again later, because every letter must stay in the answer. A letter already in the stack is skipped: its earlier copy sits in a better (or equal) place.

## Approach
Record `last[c]`. For each position i with letter c: if c is already in the stack, skip it. Otherwise, while the top is bigger than c and `last[top] > i`, pop it (and mark it as not in the stack). Push c. The stack is the answer.

Example `bcabc`: b, bc, then a pops c and b (both come again) → a, ab, abc.

## Why it works
The stack is always the smallest valid start for what has been read. Popping a bigger letter that comes again makes an earlier position smaller, and the letter can be taken later, so the result only improves. A letter that does not come again must stay, so the stack never loses a letter it needs. When a letter c comes again while already in the stack, the letter right after c in the stack is bigger than c (a smaller one would have popped c, since c comes again). Moving c later would put that bigger letter in c's place, so keeping the earlier copy is right.

## Complexity
$O(n)$ time: each letter is pushed and popped at most once per appearance; $O(σ)$ extra space.

## Pitfalls
- Skip letters already in the stack, or the answer gets duplicates.
- Use `last[top] > i`, strictly: the current position is not "later".
