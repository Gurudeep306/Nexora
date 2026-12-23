## Intuition
Two keys: marks (descending) decide, and the name (ascending) breaks ties. One comparator can look at both, or two passes of a stable sort can do it, minor key first.

## Approach
Sort with the key (−marks, name): compare marks first, highest first; if equal, compare names alphabetically.

For dev 70, anu 90, fay 70, bo 80, eli 90, cyd 80: anu 90, eli 90, bo 80, cyd 80, dev 70, fay 70.

## Why it works
The comparator defines a total order: records are ordered by marks, and within equal marks by name. Any correct sort outputs records in that order. Duplicate (name, marks) records are identical lines, so their relative order does not show.

## Complexity
O(n log n) comparisons; each string comparison costs up to the name length.

## Pitfalls
- In Python, `reverse=True` would also reverse the names; negate the marks instead.
- In Java, compare names with `compareTo`, not `==`.
