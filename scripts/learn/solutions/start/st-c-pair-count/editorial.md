## Intuition
Trying every pair is $n(n-1)/2 \approx 2\cdot10^{10}$ checks: far too slow. Walk the array once instead and remember what you have seen. When you reach $a_j$, every earlier $a_i$ equal to $k - a_j$ makes a pair, so add how many of those you have seen.

## Approach
Keep a hash map `seen` from value to how many times it appeared so far. For each $x$ in order: `count += seen[k - x]`, then `seen[x] += 1`.

`1 5 7 3 4 6 2`, k = 10: at 7 nothing; at 3 → 7 seen once (+1); at 4, 6 → 4 seen (+1)… total 2.

The animation and the C++ and C solutions use the other fast method from the lesson: sort, then move two pointers inward, counting runs of equal values. Both are correct; the map is $O(n)$ on average, sorting is $O(n \log n)$.

## Why it works
Each pair $i < j$ is counted exactly once: at step $j$, when $a_i$ is already in `seen`. Adding $x$ to `seen` only after counting stops $x$ pairing with itself.

## Complexity
$O(n)$ average time, $O(n)$ space.

## Pitfalls
- The count can reach $n(n-1)/2 \approx 2\cdot10^{10}$: 64-bit.
- $k - x$ can reach $3\cdot10^9$: compute it in 64 bits.
- Adding $x$ before counting counts $(x, x)$ when $2x = k$.
