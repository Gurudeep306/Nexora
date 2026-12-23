## Intuition
School addition: line the numbers up on the right, add column by column, write `sum % 10`, and carry `sum / 10` to the next column.

## Approach
Pointers `i`, `j` at the last digits, `carry = 0`. While any digit or the carry remains: `sum = carry + digit(a, i) + digit(b, j)`, write `sum % 10`, `carry = sum / 10`, step left. Reverse the written digits.

## Why it works
Each column holds at most 9 + 9 + 1 = 19, so the carry is always 0 or 1, and column addition is exact for numbers of any length.

## Complexity
Time $O(\max(n, m))$, space $O(\max(n, m))$.

## Pitfalls
- No built-in integer type holds 10⁴ digits (Python's can, but the point is the method, and Python limits string conversion of huge integers by default).
- Keep the final carry: `999 + 1 = 1000`.
