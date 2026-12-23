## Intuition
We need two things in O(1): find a key, and know which key was used longest ago. A hash map finds keys. A doubly linked list keeps keys in order of use: the most recent at the back, the least recent at the front. The map stores, for each key, a pointer to its list node, so a used key can be cut out and moved to the back in O(1).

## Approach
- `get k`: if k is in the map, move its node to the back and print its value; else −1.
- `put k v`: if k exists, update the value and move the node to the back. Otherwise add a new node at the back; if there are now more than `cap` keys, remove the front node and erase its key from the map.

## Why it works
The list is always ordered by last use, because every use moves the key to the back and nothing else reorders it. So the front is the least recently used key, the one to evict. Unlinking a node needs only its neighbours, which a doubly linked list stores.

## Complexity
$O(1)$ per operation, $O(\text{cap})$ memory.

## Pitfalls
- `put` on an existing key is a use too: move it, and do not evict.
- Erase the evicted key from the map as well as the list.
- A singly linked list cannot unlink a node in O(1): you need its previous node.
