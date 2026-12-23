## Intuition
Two keys: the length decides first, the letters break ties. A comparator that checks them in that order, or a key of (length, word), does it in one sort.

## Approach
Sort with: if the lengths differ, the shorter word first; otherwise dictionary order. Print one word per line.

For pear fig apple kiwi date: fig, then date kiwi pear (length 4, alphabetical), then apple.

## Why it works
The comparator is a lexicographic order on the pair (length, word), which is a valid total order, so any correct sort outputs the words in that order. Equal words print identically, so their order does not matter.

## Complexity
O(n log n) comparisons; each may cost up to the word length.

## Pitfalls
- In C, compare lengths as size_t without subtracting them, or cast carefully.
