## Intuition
With n up to 10^9 an n × n matrix is impossible, and scanning all m edges for each of q questions is 4·10^10 steps. But only m pairs are ever "yes". Store just those pairs in a hash set and each question becomes one lookup.

## Approach
For every edge `u v`, insert the key for (min(u, v), max(u, v)) into a set. Ordering the pair makes "1 2" and "2 1" the same key. For a question `u v`, answer YES if the ordered pair is in the set.

A pair of numbers up to 10^9 fits in one 64-bit key: `u · 2^31 + v`. In C, sort the keys once and answer with binary search. In JavaScript, a number can't hold that key exactly, so use a map from u to a set of v.

## Why it works
The set holds exactly the m unordered edges, so membership is exactly "is there an edge". A question with u = v is never in the set because there are no self-loops, so it answers NO.

## Complexity
$O(m + q)$ expected time with hashing, or $O((m + q)\log m)$ with sort and binary search. Memory is $O(m)$, independent of n.

## Pitfalls
- Using `u * 1000000000 + v` in a 32-bit int: it overflows. Use 64 bits.
- Forgetting to order the pair: "2 1" would miss the stored "1 2".
- In JavaScript, `u * 1e9 + v` can reach 10^18, past the 2^53 limit where numbers stay exact.
