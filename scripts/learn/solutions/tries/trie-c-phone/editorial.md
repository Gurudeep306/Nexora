## Intuition
Insert the numbers into a trie over the digits 0–9. The list breaks the rule exactly when an insert either passes through a node that already ends a number (an earlier number is a prefix of this one), or ends on a node that already existed (this number is a prefix of an earlier one, or equal to it).

## Approach
For each number, walk and create nodes digit by digit:
1. If a node on the way carries `end`, answer NO.
2. If the last step created no node, answer NO.
3. Otherwise mark the last node `end`.

If every number goes in cleanly, answer YES.

For `911`, `97625999`, `91125426`: inserting `91125426` passes through the `end` of `911`, so the answer is NO.

## Why it works
Case 1 catches "an earlier number is a prefix of this one". If the last node already existed, some earlier number went through it or ended there, so this number is a prefix of (or equal to) an earlier one: case 2. Every bad pair is caught when its second number is inserted.

## Complexity
O(total digits). Sorting the numbers and comparing neighbours is a second solution in O(S log n).

## Pitfalls
- Check both directions: a short number after a long one is caught only by case 2.
- Equal numbers count as inconsistent.
