## Intuition
A recursive parser would call itself at every `[` and return at every `]`, and the only thing each call remembers is how deep it is. So the whole call stack can be replaced by one integer: depth goes up at `[` and down at `]`.

## Approach
Scan the line once with depth = 0 and total = 0. On `[` add 1 to depth; on `]` subtract 1; skip commas; on a number (an optional minus and digits) read it and add number × depth.

## Why it works
When a number is read, depth equals the number of lists that are open around it, which is exactly its depth in the nested list. The recursive solution would reach the same number with the same depth on its stack.

## Complexity
Time $O(L)$ for a line of L characters, memory $O(1)$, no recursion. A recursive parser would need 10⁵ nested calls, which overflows the default stack in Java, Python and JavaScript.

## Pitfalls
- Numbers may be negative.
- The total can reach about 2·10⁹ (a single number 1000 at depth 10⁵ is 10⁸, but many numbers add up): use 64-bit integers.
