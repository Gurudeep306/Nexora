## Intuition
Versions compare like words, but each "letter" is a whole number: 1.10 vs 1.9 compares 10 with 9, not "1" with "9". Split each version into a list of numbers and compare the lists element by element; a list that runs out first (with every part equal so far) is smaller.

## Approach
Parse every version once into its parts. Sort with a comparator: walk both lists; at the first difference the smaller number wins; if one list ends first, it is smaller.

For 1.10 1.9 1.2.0 1.2 2: 1.2, 1.2.0, 1.9, 1.10, 2.

## Why it works
This is lexicographic order on sequences of integers, a total order; parsing turns the numeric comparison of parts into plain integer comparison. Python tuples and C++ vectors already compare exactly this way.

## Complexity
O(n log n) comparisons, each over at most 4 parts.

## Pitfalls
- Comparing the strings directly puts 1.10 before 1.9.
- Parse once, outside the comparator.
