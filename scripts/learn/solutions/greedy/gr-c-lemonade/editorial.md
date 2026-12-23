## Intuition
You only ever hold ₹5 and ₹10 notes (₹20s are never useful as change). The only real choice comes with a ₹20: give back 10 + 5, or 5 + 5 + 5?

## Approach
Count fives and tens.
- ₹5: one more five.
- ₹10: give a five back (fail if none); one more ten.
- ₹20: give 10 + 5 if possible, else 5 + 5 + 5, else fail.

## Why it works
A ₹5 note can pay any change; a ₹10 can only help with a ₹20. So when a ₹20 arrives, spending the ₹10 keeps the more flexible fives for later. Any plan that pays 5 + 5 + 5 while holding a ten can be changed to pay 10 + 5 instead and keep two extra fives, which never hurts.

## Complexity
$O(n)$ time, $O(1)$ space.

## Pitfalls
- Paying 5 + 5 + 5 first wastes fives: `5 5 5 10 20` still works, but `5 5 10 5 20 …` style inputs expose it in other orders.
- Read all input even after a failure is found (or just stop: the answer is already NO).
