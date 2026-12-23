## Intuition
Add as on paper, from the rightmost digits, carrying 1 whenever a column sums to 2 or 3. In binary a column's digit is `sum % 2` and the carry is `sum / 2`.

## Approach
`i` at the end of a, `j` at the end of b, `carry = 0`. While `i ≥ 0` or `j ≥ 0` or `carry`: `sum = carry + a[i] + b[j]` (a missing digit counts 0), write `sum % 2`, set `carry = sum / 2`. The digits come out right to left, so reverse at the end.

## Why it works
This is the column addition every number system uses; each column's sum is at most 1 + 1 + 1 = 3, so the carry is 0 or 1.

## Complexity
Time $O(\max(n, m))$, space $O(\max(n, m))$ for the answer.

## Pitfalls
- Converting to an integer overflows: the inputs have up to 10⁴ bits.
- Do not forget the last carry: `1 + 1` is `10`.
