## Intuition
The mirror image of the largest number: for any two pieces, put first the one whose join is smaller. Leading zeros are kept, so there is no special case for 0.

## Approach
Sort the strings with "x before y when x + y < y + x", then join.

For 3 30 34 5 9: 30 comes before 3 because 303 < 330, giving 3033459.

## Why it works
The rule compares the same fixed score as the largest-number rule, in the other direction, so it is a consistent order, and the same exchange argument shows the sorted order gives the smallest join. All joins have the same length, so dictionary order equals numeric order.

## Complexity
O(n log n) comparisons of short strings.

## Pitfalls
- Plain dictionary order puts 3 before 30 and gives 3303459, which is larger.
