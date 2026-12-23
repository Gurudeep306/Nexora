## Intuition
We only need the largest and smallest count, and counts move by one at a time. So keep a sorted linked list of the counts that are present, with `fc[c]` = how many keys have count c. Max is the list's tail, min is its head. When a key moves from c to c + 1, the count c + 1 belongs right after c in the list, so it can be inserted there in O(1) without searching.

## Approach
- `cnt[k]` per key; `fc[c]`; a doubly linked list of counts with `fc[c] > 0`, in increasing order (node c for count c, a sentinel at 0).
- `inc k` (c → c + 1): if count c + 1 is not in the list, insert it after c (after the sentinel if c = 0). Then `fc[c]--`; unlink c if it hit 0.
- `dec k` (c → c − 1): if c − 1 ≥ 1 and it is not in the list, insert it before c. Then `fc[c]--` and unlink c if it hit 0.
- `max`: the node before the sentinel; `min`: the node after it (0 if the list is empty).

## Why it works
The new count is always next to the old one in sorted order, because no count lies strictly between c and c ± 1. Insert the neighbour before unlinking c, so there is always a place to attach it. The list stays sorted, and its ends are the min and max.

## Complexity
$O(1)$ per operation (plus hashing the key). Memory $O(q)$.

## Pitfalls
- Insert the new count before removing the old one.
- A key whose count drops to 0 is removed: it no longer counts toward `min`.
- `dec` of an absent key does nothing.
