## Intuition
There are only 26 lowercase letters, so a plain array of 26 counters, indexed by `c − 'a'`, is a perfect (and very fast) hash map.

## Approach
`cnt[26] = {0}`; for each character, `cnt[c − 'a']++`. Then for `k = 0…25`, print the letter `'a' + k` and `cnt[k]` when `cnt[k] > 0`.

## Why it works
`c − 'a'` maps a…z to 0…25 one-to-one, so each letter has its own counter. Reading the counters in index order prints the letters in alphabetical order for free.

## Complexity
Time $O(n + 26)$, space $O(26)$.

## Pitfalls
- Calling `s.count(c)` for each of 26 letters is fine (26 passes), but calling it for each position is $O(n^2)$.
