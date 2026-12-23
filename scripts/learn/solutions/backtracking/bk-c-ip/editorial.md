## Intuition
An address is four parts, and each part takes the next 1, 2 or 3 digits. So there are at most $3^4 = 81$ ways to cut: try them all, refusing a part the moment it is invalid.

## Approach
`go(i, parts)`: if 4 parts are chosen, save the address when `i == len`. Otherwise for length 1, 2, 3: take `s[i : i + len]` if it fits, has no leading zero (unless it is "0") and is at most 255, and recurse. Sort the results as text and print the count, or 0.

## Why it works
Every valid address is a cut of the string into four valid parts, and the search tries every cut whose parts are valid, so it finds each address exactly once. Prune early: a string longer than 12 digits or shorter than 4 has no answers at all.

## Complexity
At most 81 leaves: $O(1)$ for any input.

## Pitfalls
- "0" is a valid part, but "00" and "01" are not.
- Sorting as text is required: "1.0.10.23" comes before "1.0.102.3".
