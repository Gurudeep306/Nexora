## Intuition
Turn each letter into its place in the alphabet (0 to 25), add k, wrap around with `% 26`, and turn it back into a letter.

## Approach
First reduce `k = k % 26`: shifting by 26 changes nothing, so a huge k is the same as a small one. Then for a lowercase `c`: `'a' + (c - 'a' + k) % 26`; for uppercase the same with `'A'`. Other characters are copied.

## Why it works
`c - 'a'` is the letter's index in 0…25. Adding k and taking the remainder by 26 moves it k places forward on a circle of 26, which is exactly the wrap-around from z to a.

## Complexity
Time $O(n)$, space $O(n)$ for the output.

## Pitfalls
- Without `k % 26` first, `c - 'a' + k` can overflow a `char` (and with k up to 10⁹, it is out of range).
- The text line may contain spaces: read the whole second line.
