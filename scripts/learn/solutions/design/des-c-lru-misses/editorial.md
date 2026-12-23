## Intuition
This is the LRU cache from the operating system's side: memory is the cache, pages are keys, and a page fault is a miss. Run an LRU cache over the requests and count the misses.

## Approach
Keep a hash map of pages in memory and a doubly linked list in order of last use. For each request:
- In memory: move the page to the back (a hit).
- Not in memory: count a fault, add the page at the back, and if memory holds more than `c` pages, remove the front one.

## Why it works
LRU evicts the page whose last use is furthest in the past, and the list keeps pages ordered by last use, so its front is that page. Every request is one O(1) cache operation.

## Complexity
$O(n)$ time, $O(c)$ memory. (Simulating with a plain list and searching it is $O(nc)$.)

## Pitfalls
- A hit is still a use: move the page to the back.
- The first `c` distinct pages are all faults, even though nothing is evicted.
- Page numbers go up to $10^9$: use a hash map, not an array indexed by page.
