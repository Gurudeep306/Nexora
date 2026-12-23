## Intuition
Put every value into a set; the set keeps one copy of each, so its size is the answer.

## Approach
Insert all n values into a hash set and print its size. Alternative: sort and count positions where a value differs from the one before.

## Why it works
A set holds each distinct value exactly once, however many times it is inserted.

## Complexity
O(n) expected with a hash set, O(n log n) with sorting; O(n) memory.

## Pitfalls
- Values reach 10¹⁸: use 64-bit integers. In JavaScript, `Number("999999999999999999")` rounds to 10¹⁸ and merges different values; keep the values as strings (or BigInt).
