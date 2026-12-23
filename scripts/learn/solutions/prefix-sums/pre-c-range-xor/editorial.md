## Intuition
XOR behaves like addition for prefix tricks, and it is its own inverse: x XOR x = 0. So X[r + 1] XOR X[l] cancels everything before l.

## Approach
X[0] = 0, X[i + 1] = X[i] XOR a[i]. Each query (l, r) answers X[r + 1] XOR X[l].

For 5 3 8 6 1 4 and the query (1, 3): X = 0 5 6 14 8 9 13; X[4] XOR X[1] = 8 XOR 5 = 13 = 3 XOR 8 XOR 6.

## Why it works
X[r + 1] = (a[0] ⊕ … ⊕ a[l − 1]) ⊕ (a[l] ⊕ … ⊕ a[r]) = X[l] ⊕ answer. XOR both sides with X[l] and the common part cancels, because XOR is associative, commutative, and every value is its own inverse.

## Complexity
O(n + q) time, O(n) memory.

## Pitfalls
- Using subtraction instead of XOR: XOR does not carry, so X[r + 1] − X[l] is wrong.
- Values are below 2³⁰, so 32-bit integers are enough.
