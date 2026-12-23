## Intuition
The sequence is compared from its first number. Whatever happens later, a number put at the front now sits in front of everything that is in the deque. So a new number should go to the front exactly when it is smaller than the current front; otherwise putting it in front would make the sequence start bigger.

## Approach
Put the first number in the deque. For each next number x: if x < front, push it at the front; otherwise push it at the back. Print the deque.

## Why it works
Numbers pushed later at the front go before x, and numbers pushed later at the back go after it, so the relative order of the current deque and x is fixed now. Comparing `x, D` with `D, x` lexicographically, the first position decides: `x` against `D[0]`. Choosing the smaller start at every step is never worse, because later choices are available either way.

## Complexity
$O(n)$ time and memory.

## Pitfalls
- Compare with the current front, not with the last number added.
- A plain array with insert-at-front is $O(n)$ per insert: use a deque (or fill an array of size 2n from the middle outwards).
