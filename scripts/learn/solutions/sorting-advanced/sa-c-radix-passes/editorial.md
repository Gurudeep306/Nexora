## Intuition
LSD radix sort sorts by one digit at a time, starting with the ones digit, and each pass must be **stable** so it keeps the order the earlier passes built. Ten buckets per pass, filled in input order and read back in bucket order, are exactly such a stable pass.

## Approach
For exp = 1, 10, 100, … : put each value in bucket ⌊x / exp⌋ mod 10, keeping input order inside each bucket; join buckets 0 to 9; print the array. Stop after the pass for the largest value's top digit (exactly one pass if the maximum is 0 or has one digit).

For 31 12 21 22: the ones pass gives 31 21 12 22, the tens pass gives 12 21 22 31.

## Why it works
After the pass on digit d, the array is sorted by the last d digits: the new digit orders the values, and stability keeps the older order (the last d − 1 digits) among values that share the new digit. After the last pass, values are sorted by all their digits.

## Complexity
O(d · (n + 10)) time and O(n) memory, with d ≤ 5 digits here.

## Pitfalls
- A pass must be stable: walk the input from the left into the buckets (or from the right when using counting sort with end positions).
- Loop while exp ≤ max, but always do at least one pass.
