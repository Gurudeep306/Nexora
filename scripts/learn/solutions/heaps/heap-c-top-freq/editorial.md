## Intuition
First count every value with a hash map. Now each distinct value has a score, its count, and the task is top-k by score: keep a min-heap of size k ordered by "worse first", so the root is the weakest of the kept values and the one to evict.

## Approach
1. Count occurrences.
2. Define "better": a higher count, or the same count and a smaller value.
3. Push each (count, value) into a heap whose root is the *worst* kept entry; when the size exceeds k, pop the root.
4. Pop everything (worst first), reverse, and print value and count.

For `1 1 1 2 2 3 4 4 4 4 5 5` and k = 2 the counts are 1×3, 2×2, 3×1, 4×4, 5×2; the heap keeps 4×4 and 1×3.

## Why it works
Same invariant as "Top-k": after each push-and-trim, the heap holds the k best entries so far under the "better" order. Ties are part of that order, so the kept set and the printed order are unique.

## Complexity
O(n) to count and O(d log k) for the heap, where d is the number of distinct values. Memory O(d).

## Pitfalls
- The heap root must be the *worst* entry: smaller count first, and among equal counts the *larger* value first.
- Print from best to worst: reverse the popped order.
- Bucket sort by count gives O(n), a good follow-up.
