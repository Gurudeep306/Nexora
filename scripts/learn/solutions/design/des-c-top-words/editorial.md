## Intuition
Counting is a hash map. "The k most frequent" is a selection: walk the counts with a heap of size k, ordered so that the **worst** of the current best k sits on top and can be thrown out. "Worst" means a smaller count, or the same count and a later word in the alphabet.

## Approach
- `cnt[word]++` on each `add`.
- `top k`: walk every (word, count). Push it into a heap whose top is the worst entry; if the heap holds more than k, pop the top. At the end, pop everything and reverse to list from best to worst.

## Why it works
The heap keeps the k best entries seen so far under the order "higher count first, then alphabetical"; whenever it overflows, the entry it drops is beaten by k others, so it cannot be in the answer. With the tie rule built into the order, the final list is exactly the required one.

## Complexity
`add`: $O(1)$. `top k`: $O(d \log k)$ for d distinct words.

## Pitfalls
- Ties: the word **earlier** in the alphabet ranks higher, so on equal counts the later word is the worse one.
- Fewer than k distinct words: print them all.
