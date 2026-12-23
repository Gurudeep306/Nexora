## Intuition
Which of two numbers x and y should come first? Just try both: compare the strings x + y and y + x and put first the one that gives the bigger result. That rule is a valid comparator, so sorting with it arranges the whole list.

## Approach
Convert the values to strings. Sort with "x before y if x + y > y + x". Join the strings. If the result starts with 0, every value was 0: print 0.

For 3 30 34 5 9: the order is 9, 5, 34, 3, 30 ("330" > "303"), giving 9534330.

## Why it works
The rule is transitive: x + y > y + x means x·10^|y| + y > y·10^|x| + x, which rearranges to x / (10^|x| − 1) > y / (10^|y| − 1). So it orders the values by a single real-valued key, and sorting is well defined. If any two neighbours in the result broke the rule, swapping them would make a larger number, so the sorted order is the largest.

## Complexity
O(n log n) comparisons, each O(length) ≤ 20 characters.

## Pitfalls
- Comparing as numbers (or plain string order) is wrong: "9" > "34" as strings, but "3" vs "30" needs the concatenation test.
- All zeros must print a single 0, not 000.
