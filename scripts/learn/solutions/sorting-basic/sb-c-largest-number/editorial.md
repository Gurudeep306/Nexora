## Intuition
Neither numeric order nor dictionary order works: 9 must come before 34 (numeric order fails) and 3 before 30 (dictionary order fails, since "330" > "303"). The right question for any two pieces is direct: which join is bigger, x then y, or y then x?

## Approach
Turn the numbers into strings. Sort with the comparator "x before y when x + y > y + x" (string comparison works because both joins have the same length). Join the result. If the first piece is "0", every piece is 0, so print 0.

For 3 30 34 5 9: the order 9, 5, 34, 3, 30 gives 9534330.

## Why it works
For pieces with d_x and d_y digits, x + y > y + x is the same as v_x / (10^{d_x} − 1) > v_y / (10^{d_y} − 1), so the comparator ranks pieces by a fixed score: it is consistent and transitive. In the sorted order no neighbouring swap can increase the number, and an exchange argument shows that any other order can be improved step by step into this one.

## Complexity
O(n log n) comparisons, each O(digits) = O(10).

## Pitfalls
- 0 0 must print 0, not 00.
- Compare the joined strings, not their numeric values: they can reach 20 digits.
