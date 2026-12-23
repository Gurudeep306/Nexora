## Intuition
Only how often each letter appears matters. A letter with code length ℓ that appears f times costs f·ℓ bits. Frequent letters should get short codes, which is exactly what Huffman's rule does: keep merging the two least frequent groups.

## Approach
Count the 26 letters. If only one distinct letter is used, every copy needs 1 bit: print the length. Otherwise put the non-zero counts in a min-heap and, while two or more remain, pop x and y, add x + y to the answer and push x + y. Print the answer.

## Why it works
A prefix code is a binary tree with letters at the leaves, and the total bits are the sum of frequency × depth. Each merge of x and y pushes both groups one level deeper, adding x + y bits. Huffman's exchange argument shows the two rarest letters can be deepest siblings in an optimal tree, so merging them first loses nothing.

## Complexity
$O(n + σ \log σ)$ with σ ≤ 26 distinct letters.

## Pitfalls
- One distinct letter: the heap loop adds nothing, but the answer is the text length (a 1-bit code).
- The answer can exceed 2³¹ only barely (2·10⁵ × 25): 64-bit is safe.
