## Intuition
Keep the numbers that have appeared exactly once in a linked list, in order of arrival. The answer to `show` is the list's head. A count per number says when a number joins (count becomes 1) or leaves (count becomes 2). A hash map from number to list node makes the removal O(1): the same pairing as an LRU cache.

## Approach
- `add x`: increase `cnt[x]`. If it became 1, append x to the list. If it became 2, unlink x's node.
- `show`: print the list's head, or −1.
Feed the starting numbers through `add` first.

## Why it works
A number is in the list exactly while its count is 1, and numbers are appended in the order they first appear, so the head is the earliest number that is still unique. Counts above 2 change nothing.

## Complexity
$O(1)$ per operation, $O(n + q)$ memory.

## Pitfalls
- Unlink only on the step from 1 to 2; a third copy must not unlink again.
- A number that was unique and then repeated never comes back: counts only grow.
