## Intuition
This is "k numbers from 1 to n" with n = 9, plus a running total. Pick digits in increasing order and stop a branch once the next digit is already bigger than the sum still needed.

## Approach
`go(start, left)`: if the list has k digits, save it when `left == 0`, and return. For d from start to 9: break if `d > left`; append d, recurse with `(d + 1, left − d)`, pop.

## Why it works
Increasing order builds each set once, in dictionary order. The break is safe because every later digit is larger still, and the sum only grows.

## Complexity
At most $2^9 = 512$ sets of digits, so constant time.

## Pitfalls
- A list that reaches `left == 0` with fewer than k digits is not an answer: check the length too.
