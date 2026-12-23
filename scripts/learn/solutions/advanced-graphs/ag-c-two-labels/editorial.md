## Intuition
Two labels and pairwise penalties is exactly what a cut can express. Source side means sky, sink side means ground. Being on the sink side cuts the source arc, being on the source side cuts the sink arc, and touching patches on different sides cut the arc between them.

## Approach
For patch i: source → i with capacity b_i (paid if i is labelled ground) and i → sink with capacity a_i (paid if labelled sky). For touching patches u, v with penalty c: one arc pair with capacity c both ways. Print the max flow.

## Why it works
Any labelling is a cut, and its capacity adds exactly: b_i for each ground patch, a_i for each sky patch, and c for each touching pair split across the sides. So the minimum cut is the cheapest labelling, and it equals the max flow.

## Complexity
$O(V^2 E)$ worst case, instant for 300 patches.

## Pitfalls
- Swapping a and b gives the labels backwards; check with the sample.
- Each touching pair is one arc pair with capacity c both ways, not two pairs (that would charge 2c).
