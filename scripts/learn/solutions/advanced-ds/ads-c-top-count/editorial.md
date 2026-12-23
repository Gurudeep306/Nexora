## Intuition
In a sliding window, the highest frequency is easy to raise when a copy enters, but after a removal the old maximum may be gone and nothing says what the new one is. The trick: also count how many values have each frequency. If the last value with the top frequency loses a copy, that value now has frequency top − 1, so the new maximum is exactly top − 1.

## Approach
1. Compress values; sort questions in Mo's order.
2. Keep `cnt[x]` (copies of x in the window), `of[k]` (how many values have exactly k copies) and `top`.
   - add: k = cnt[x]; `of[k]--`, `of[k+1]++`, `cnt[x] = k + 1`; if k + 1 > top, top = k + 1.
   - remove: k = cnt[x]; `of[k]--`, `of[k−1]++`, `cnt[x] = k − 1`; if k = top and now `of[k] = 0`, top = k − 1.
3. Move the window to each question and record `top`.

Sample: 2 1 3 2 2 has three 2s, so the answer for positions 2…6 is 3.

## Why it works
`top` only falls when the last value at frequency top loses a copy. That value now has frequency top − 1, so some value has frequency top − 1 and none has more: the new maximum is top − 1. A removal changes one count by one, so it can never fall further.

## Complexity
O((n + q)·√n) moves, each O(1).

## Pitfalls
- A max-heap or a sorted set also works but costs a log factor per move, which is too slow in some languages.
- The window is never empty when a question is answered, so `top` is at least 1 there.
