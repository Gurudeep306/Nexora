## Intuition
The LRU design does not change; only the "is it full?" test does. Instead of counting keys, keep the total size, and evict from the least recent end **until** the total fits again. One big item can push out several small ones.

## Approach
Hash map + doubly linked list ordered by use, plus `used` = total size.
- `get k`: as in LRU; print the size or −1.
- `put k size`: if k exists, remove it (subtract its size). Add it at the back with the new size. Then, while `used > B`, remove the front key and subtract its size. Print how many keys were removed.

## Why it works
Removing the old entry first makes the new one the most recent, exactly like a fresh insert. Each eviction removes the least recently used key, which is the LRU rule. Because every size is at most B, the loop stops before it reaches the new key.

## Complexity
Each key is evicted at most once per insertion, so the whole run is $O(q)$ amortised. $O(q)$ memory.

## Pitfalls
- Updating a key's size can grow the total: evict after updates too.
- Subtract the **old** size when replacing a key.
- Totals can pass $2^{31}$: use 64-bit.
