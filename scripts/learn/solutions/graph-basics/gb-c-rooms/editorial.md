## Intuition
A key to room v found in room u is an arrow u → v: once you are in u, you can get into v. You start in room 0, so the rooms you can enter are exactly the rooms reachable from 0. The answer is YES when that is all n rooms.

## Approach
Read each room's keys as its list of arrows. DFS from room 0 with an explicit stack: pop a room, and for each key whose room is not yet open, open it (mark it) and push it. At the end, check that every room is marked.

## Why it works
You can enter a room exactly when you have collected its key, which happens exactly when some room you could enter holds it. That is the definition of reachability from room 0 along the key arrows, and the traversal computes it. Keys to rooms already open, or to the room you are standing in, change nothing and are skipped by the seen check.

## Complexity
$O(n + K)$ where K is the total number of keys.

## Pitfalls
- Treating keys as two-way: a key to room 3 inside room 1 does not let room 3 open room 1.
- Stopping early when a room has no keys: other open rooms may still hold keys you have not used.
- Recursion depth: a chain of 10^5 rooms, each holding the next key, is a 10^5-deep recursion.
