## Intuition
Count every letter in 26 counters, then pick the largest counter. Scanning the counters from `a` to `z` and replacing the best only on a strictly larger count keeps the alphabetically first letter on a tie.

## Approach
`cnt[c − 'a']++` for each character. Then `best = 0`; for `k = 1…25`, if `cnt[k] > cnt[best]`, set `best = k`. Print `'a' + best` and `cnt[best]`.

## Why it works
The scan visits letters in alphabetical order and only moves on a strict improvement, so among tied letters the earliest stays.

## Complexity
Time $O(n + 26)$, space $O(26)$.

## Pitfalls
- Using `>=` instead of `>` picks the *last* tied letter.
