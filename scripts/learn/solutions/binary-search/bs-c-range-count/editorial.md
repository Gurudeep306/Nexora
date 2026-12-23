## Intuition
Once the list is sorted, the values between l and r form one contiguous block. Its start is lower_bound(l) and its end is upper_bound(r), so each question is two binary searches.

## Approach
Sort the list once. For each question print upper_bound(r) − lower_bound(l).

For 10 1 10 3 4 sorted to 1 3 4 10 10: the question 2..9 gives upper_bound(9) = 3 minus lower_bound(2) = 1, so 2 (the values 3 and 4).

## Why it works
upper_bound(r) counts the values ≤ r and lower_bound(l) counts the values < l. Their difference counts the values with l ≤ value ≤ r. Because l ≤ r, the difference is never negative.

## Complexity
O(n log n) to sort, then O(log n) per question. O(n) memory.

## Pitfalls
- Use upper_bound for r and lower_bound for l so both ends are included.
- Answering each question with a scan costs O(n · q) = 4·10¹⁰: too slow.
