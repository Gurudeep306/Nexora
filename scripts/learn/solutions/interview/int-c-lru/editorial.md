## Intuition
Two needs, each with its classic tool: find a key fast (a hash map) and know which key was used longest ago, while moving any key to "just used" in O(1) (a doubly linked list in order of use). The map points straight at the key's list node.

## Approach
Keep the list from least to most recently used. `get k`: if k is in the map, move its node to the end and print its value; else print −1. `put k v`: if k exists, update and move to the end; otherwise add a node at the end, and if the size passes cap, remove the node at the front (and its map entry).

Example (cap 2): put 1, put 2, get 1 → 1 (order 2, 1), put 3 evicts 2, get 2 → −1.

## Why it works
After every operation the list order is the order of last use, because each use moves exactly its key to the end and nothing else changes position. So the front is always the least recently used key, which is the one the rule removes.

## Complexity
O(1) per operation (expected, for the hash map), O(cap) memory. Ready-made versions: `LinkedHashMap` with access order in Java, `OrderedDict.move_to_end` in Python, a `Map` (which keeps insertion order) in JavaScript.

## Pitfalls
- A `get` counts as a use: forgetting to move the key evicts the wrong one.
- Updating an existing key does not grow the cache, so it never evicts.
- A list scan to find a key makes each operation O(cap).
