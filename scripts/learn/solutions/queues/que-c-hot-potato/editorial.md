## Intuition
Passing the parcel k − 1 times just moves the first k − 1 children to the back, one by one. In a circle that is the same as moving a pointer k − 1 places forward. The child under the pointer is out, and the pointer then already sits on the next child.

## Approach
Keep the children in a list and a pointer `p = 0` to the front. Each round, `p = (p + k − 1) mod size`, print and remove the child at `p`. After removal the next child slides into position `p`, so if `p == size` wrap it to 0. Stop when one child is left.

## Why it works
Rotating a queue by one (front to back) keeps the circular order and moves the front one step along it. Doing that k − 1 times moves the front k − 1 steps, which is exactly `p + k − 1` taken modulo the current size. Taking the modulo also handles huge k without simulating every pass.

## Complexity
n − 1 rounds, each removing from a list of up to n: $O(n^2)$ time, at most 4·10⁶ steps here. Memory $O(n)$.

## Pitfalls
- k can be 10⁹: never pass the parcel one step at a time. Reduce `k − 1` modulo the current size.
- With k = 1 the front child leaves each round: the order is 1, 2, …, n − 1 and n wins.
