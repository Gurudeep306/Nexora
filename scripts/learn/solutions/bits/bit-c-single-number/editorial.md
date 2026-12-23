## Intuition
XOR has two key facts: a XOR a = 0 and a XOR 0 = a. It is also order-free. So if you XOR every number, each pair cancels itself and the lone number is all that is left.

## Approach
x = 0; for each value v, x ^= v. Print x.

## Why it works
Regroup the XOR so equal numbers sit together (allowed, because XOR is commutative and associative). Each pair gives 0, and the single value XOR 0 is itself.

## Complexity
Time $O(n)$, memory $O(1)$.

## Pitfalls
- A hash map works too, but uses $O(n)$ memory; the point here is the O(1) trick.
