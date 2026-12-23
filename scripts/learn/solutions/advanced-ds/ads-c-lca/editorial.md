## Intuition
The lowest common manager is where the two chains of bosses, from u and from v, first meet. Walking both chains one step at a time is O(depth) per question, far too slow on a long chain. With a binary lifting table we can make both walks in jumps of powers of two.

## Approach
1. Build `depth` and the table `up[b][v]` (the person 2ᵇ levels above v, with the head pointing to itself), as for the k-th boss.
2. For (u, v), let u be the deeper one and lift it by `depth[u] − depth[v]` levels, one jump per 1-bit.
3. If now u = v, that person is the answer (v was above u).
4. Otherwise, for b from the largest row down to 0: if `up[b][u] ≠ up[b][v]`, jump both. A jump that lands both on the same person is refused, because that person might be above the lowest common one.
5. Now u and v are different, and their bosses are the same person: print `up[0][u]`.

Sample: for (4, 7) the depths are 2 and 3; lifting 7 one level gives 5. Then `up[0][4] = 2` and `up[0][5] = 2` are equal, so no jump is taken and the answer is the boss of 4, which is 2.

## Why it works
After levelling, let the meeting point be t levels above both. A jump of 2ᵇ lands on different people exactly when 2ᵇ &lt; t. Trying b from big to small takes exactly the jumps whose sum is t − 1 (it reads t − 1 in binary), so u and v end one level below the meeting point.

## Complexity
O(n log n) to build, O(log n) per question.

## Pitfalls
- The order matters in step 4: from the largest jump down. Going upwards can stop too low.
- Return the parent `up[0][u]`, not u.
- Handle u = v (and u above v) after levelling, before the loop.
