## Intuition
The alphabet has only 26 letters. Count how many of each there are, then write each letter as many times as it was counted, from `a` to `z`.

## Approach
`cnt[c − 'a']++` for every character; then for `k = 0…25`, append `cnt[k]` copies of `'a' + k`.

## Why it works
The output has exactly the input's letters with the same counts, and letters are written in alphabetical order. This is *counting sort*.

## Complexity
Time $O(n + 26)$, space $O(26)$ besides the output: faster than the $O(n \log n)$ of a comparison sort.

## Pitfalls
- Counting sort works because the key range (26) is tiny; for arbitrary strings use a normal sort.
