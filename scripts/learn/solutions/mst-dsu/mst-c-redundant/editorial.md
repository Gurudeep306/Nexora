## Intuition
A cable closes a loop exactly when its two computers are already connected through earlier cables. Union-find answers "already connected?" instantly, and then records the new cable.

## Approach
Process cables in order. For cable i between u and v, find both roots. If they are equal, cable i closes a loop: print i and stop. Otherwise merge the two groups. If every cable merged two groups, print 0.

## Why it works
After the first i − 1 cables, two computers share a root exactly when some path of earlier cables joins them. Adding u–v to an existing path u ⇝ v makes a cycle; if no such path exists, the cable just joins two separate trees, and no loop can appear.

## Complexity
$O((n + m)\,\alpha(n))$ time, $O(n)$ memory.

## Pitfalls
- Printing the cable that completes the network instead of the one that closes a loop.
- A second cable between the same two computers closes a loop too.
