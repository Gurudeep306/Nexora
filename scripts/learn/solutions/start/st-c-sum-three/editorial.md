## Intuition
Adding is easy; the trap is the size. Three values of $10^9$ add up to $3\cdot10^9$, which is past the largest 32-bit int ($2{,}147{,}483{,}647$).

## Approach
Read the three numbers into 64-bit integers and print their sum. `4 9 2` gives 15.

## Why it works
A signed 64-bit integer holds values up to about $9.2\cdot10^{18}$, so $\pm3\cdot10^9$ fits exactly.

## Complexity
$O(1)$ time and space.

## Pitfalls
- `int a, b, c; cout << a + b + c` passes small tests and silently wraps around on `1000000000 1000000000 1000000000`.
- In C read with `%lld`.
