## Intuition
Same idea as subset sums: the XOR of a subset is the XOR of a smaller subset with one more item. With n ≤ 20 we can afford every subset.

## Approach
x[0] = 0; x[mask] = x[mask & (mask − 1)] XOR a[lowest bit index of mask]. The answer is the largest x[mask].

## Complexity
$O(2^n)$ time and memory.

## Pitfalls
- For larger n there is a linear-basis (Gaussian elimination over bits) method in $O(30n)$; you meet it later in the course.
