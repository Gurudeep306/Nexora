## Intuition
i and i &gt;&gt; 1 have the same bits except the last one, which the shift drops. So once you know the count for i &gt;&gt; 1 (a smaller number, already computed), the count for i is that plus its last bit.

## Approach
bits[0] = 0; for i ≥ 1, bits[i] = bits[i &gt;&gt; 1] + (i & 1). Print bits[0..n].

## Complexity
$O(n)$ time and memory: one step per number, no inner loop.

## Pitfalls
- Another neat rule: bits[i] = bits[i & (i − 1)] + 1 (drop the lowest 1 bit).
