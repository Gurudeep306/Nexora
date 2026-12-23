## Intuition
This is Huffman with k children per merge instead of 2. Merge the k smallest files each time. The catch: if the files do not divide evenly, the last merge would take fewer than k files, and that small merge sits at the top, where it costs the most. Fix it by adding empty files (size 0) first, so the short merge happens at the bottom, for free.

## Approach
Let m = n. While (m − 1) is not divisible by (k − 1), add a 0 and increase m. Push everything into a min-heap. While more than one file is left: pop k files, add their total to the cost, push the total. Print the cost.

Example `1 2 3 4`, k = 3: (4 − 1) mod 2 = 1, so add one 0. Merge 0+1+2 = 3 (cost 3), then 3+3+4 = 10 (cost 13).

## Why it works
Each merge turns k files into 1, so after j merges m − j(k − 1) files remain; ending with exactly 1 needs (m − 1) divisible by (k − 1). With that padding the merge tree is a full k-ary tree, and the Huffman exchange argument applies: the k smallest files can be deepest siblings. Zero-size files add nothing to the cost, and a merge that uses some of them is just a smaller merge (at least 2 real files whenever it matters).

## Complexity
$O((n + k) \log (n + k))$ time; at most k − 2 zeros are added.

## Pitfalls
- n = 1: no merge, answer 0.
- Large k (k ≥ n): pad to k files and merge once; the answer is the sum.
- The cost reaches about 10¹⁵ or more: use 64-bit integers.
