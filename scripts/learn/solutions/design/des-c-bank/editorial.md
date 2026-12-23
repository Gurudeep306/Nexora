## Intuition
A design problem is mostly about the interface: what each call promises, and what it refuses. Here the state is one array of balances, and every operation first checks its rules, then changes the state only if all of them pass.

## Approach
Keep `bal[1..n]`. For each operation:
- `deposit a x`: valid if `1 ≤ a ≤ n`; then `bal[a] += x`.
- `withdraw a x`: valid if `a` exists and `bal[a] ≥ x`; then `bal[a] -= x`.
- `transfer a b x`: valid if both exist and `bal[a] ≥ x`; then move the money.

Print `true` or `false` for each.

## Why it works
Every check happens before any change, so a refused operation leaves the state exactly as it was. A transfer from an account to itself passes the checks and its two updates cancel out.

## Complexity
$O(1)$ per operation, $O(n)$ memory.

## Pitfalls
- Check that the account exists **before** reading `bal[a]`: account 0 or n + 1 would read outside the array.
- Balances can grow to about $2 \cdot 10^{17}$: use 64-bit integers.
- Do not withdraw first and "undo" on failure; check first.
