## Intuition
A sliding window can count equal pairs incrementally: when a copy of value x enters a window that already holds k copies of x, it forms exactly k new pairs. So the answer moves by a known amount at every step, and Mo's order makes the window's total movement about (n + q)·√n.

## Approach
1. Compress values to 0 … n − 1.
2. Sort the questions in Mo's order: by ⌊l / B⌋ with B = ⌈√n⌉, then by r (downwards in odd blocks).
3. Keep counts and `cur`, the number of equal pairs in the window.
   - add(i): `cur += cnt[a_i]`, then `cnt[a_i]++`.
   - remove(i): `cnt[a_i]--`, then `cur −= cnt[a_i]`.
4. Move the window to each question (grow first, then shrink) and record `cur`.

Sample: the window 2 1 3 2 2 (positions 2…6) holds three 2s: 3·2 / 2 = 3 pairs.

## Why it works
For each value, a window with k copies holds k(k − 1)/2 pairs. Going from k to k + 1 copies adds k, and going back from k + 1 to k subtracts k. Doing this at every add and remove keeps `cur` equal to the sum over all values.

## Complexity
O((n + q)·√n) moves of O(1) each, plus sorting.

## Pitfalls
- The order inside add and remove matters: add uses the count before raising it; remove uses it after lowering it.
- With 2·10⁴ equal values the answer is about 2·10⁸, and in general it can grow past 2³¹: use 64-bit integers.
