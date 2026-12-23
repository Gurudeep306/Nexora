## Intuition
Two arrays hold the same values with the same counts exactly when sorting turns them into the same list. Sorting removes the order, which is the only thing allowed to differ.

## Approach
Sort both arrays and compare them position by position.

For 3 1 2 3 5 and 5 3 3 2 1, both sort to 1 2 3 3 5: YES.

## Why it works
Sorting a list gives a result that depends only on its values and their counts. Equal sorted lists therefore mean equal counts, and different counts make the sorted lists differ at the first value whose count differs.

## Complexity
O(n log n). Counting with a hash map gives O(n) expected time.

## Pitfalls
- Comparing only the sums or the sets is wrong: 1 1 2 and 1 2 2 have the same set.
