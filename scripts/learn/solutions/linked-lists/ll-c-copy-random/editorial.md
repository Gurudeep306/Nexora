## Intuition
Copying `next` is easy: walk and clone. The trouble is `random`. When you clone node A, A's random may point at a node you have not cloned yet, and even if it is cloned, you have no index to find its copy.

So you need a way to go from **any original node to its copy**. A hash map (original → copy) does it with O(n) extra memory. The weave does it with none: put each copy **right after its original**, and the copy of X is simply `X.next`.

## Approach
1. **Weave.** For every original u, make `u'` with the same value and splice it in: `u → u' → (old u.next)`. The list now reads A, A′, B, B′, …
2. **Randoms.** For every original u: `u'.random = u.random ? u.random.next : null`. Since `u.random` is an original, its `.next` is its copy.
3. **Unweave.** Walk the originals: take each `u'` off into a new chain and set `u.next = u'.next`, which restores the original list exactly.

Example: 7 → 13 → 11 with randoms (null, 7, 11). After step 1: 7, 7′, 13, 13′, 11, 11′. Step 2: 13′.random = 13.random.next = 7.next = 7′. Step 3 splits them back.

The animation under this editorial plays all three passes.

## Why it works
After step 1 every original X is followed by its copy, and nothing else has changed, so `X.next` is X′ for every original X. Step 2 only writes copies' random fields, so the weave is still intact while it runs, and each copy's random lands on a copy. Step 3 visits originals in their original order (u then u.next after the fix), so each `u.next = u'.next` puts back the original next pointer, and the copies are chained in the same order.

## Complexity
Three passes over 2n nodes: **O(n)** time. Besides the n new nodes (which the answer needs), only a few pointers: **O(1)** extra memory. The hash map version is also O(n) time but O(n) extra memory; say it first in an interview, then improve.

## Pitfalls
- **Wrong stride.** After the weave, step from an original to the next original with `u = u.next.next`, not `u.next`.
- **Forgetting to restore the original.** If step 3 does not set `u.next = u'.next`, the caller's list stays woven. Here the edits to the copy would then show up in the original's line.
- **Random to null.** `u.random.next` crashes when `u.random` is null; check it first.
- **Sharing nodes.** Setting `u'.random = u.random` points the copy into the original list: the test's edits expose it.
