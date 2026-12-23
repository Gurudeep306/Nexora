## Intuition
Draw each "u trusts v" as an arrow u → v. The trusted one has an arrow coming in from every one of the other n − 1 people and no arrow going out. Those are just two degree counts, so the whole problem is counting arrows.

## Approach
Keep `in[x]` and `out[x]`. For each line `u v`, do `out[u]++` and `in[v]++`. Then scan x = 1 … n and print the first x with `in[x] == n − 1` and `out[x] == 0`, or `-1` if none.

A neat one-array version: `score[v]++`, `score[u]--`. The trusted one is the only node that can reach score n − 1, because that needs n − 1 arrows in and none out.

## Why it works
"Everyone else trusts x" means x has an arrow from each of the other n − 1 people. Pairs are listed at most once, so that is exactly `in[x] = n − 1`. "x trusts nobody" is `out[x] = 0`. Both conditions are read straight off the counts. At most one person can pass: if x and y both did, y trusts x (since everyone trusts x), so `out[y] > 0`, a contradiction.

## Complexity
$O(n + m)$ time, $O(n)$ memory.

## Pitfalls
- n = 1: the single person is trusted by all zero others and trusts nobody, so the answer is 1. The test `in[1] == 0 == n − 1` handles it with no special case.
- Checking only `in[x] == n − 1`: a person everyone trusts but who trusts someone back is not the trusted one.
- Building an n × n matrix: n is up to 10^5, so that is 10^10 cells. Counts are all you need.
