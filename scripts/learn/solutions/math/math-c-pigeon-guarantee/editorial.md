## Intuition
Think like an opponent who wants to avoid k items in one box: they can put k − 1 items in every box, n(k − 1) items in all, and still no box has k. One more item has nowhere to go without making some box reach k.

## Approach
Print n·(k − 1) + 1 for each question.

## Why it works
With n(k − 1) items the even spread shows k is not guaranteed. With n(k − 1) + 1 items, if every box held at most k − 1, there would be at most n(k − 1) items, a contradiction. This is the generalised pigeonhole principle.

## Complexity
O(1) per question.

## Pitfalls
- n(k − 1) + 1 can reach about 10¹⁸: use 64-bit integers (in JavaScript, BigInt).
- k = 1: one item already guarantees a box with one item.
