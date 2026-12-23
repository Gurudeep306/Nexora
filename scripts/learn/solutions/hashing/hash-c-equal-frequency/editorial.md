## Intuition
Trying every prefix and every removal is O(n³). Instead keep two maps while the prefix grows: `cnt[x]` (how often x appears) and `ff[f]` (how many values appear exactly f times), plus `maxf`, the largest count. A prefix of length L is good in only three shapes:

1. **Every value once** (maxf = 1): remove any one.
2. **All values at maxf, plus one value seen once**: ff[maxf] · maxf + 1 = L. Remove the single.
3. **One value at maxf, all others at maxf − 1**: ff[maxf] = 1 and ff[maxf − 1] · (maxf − 1) + maxf = L. Remove one copy of the top value.

## Approach
For each new element x: `ff[cnt[x]]--`, `cnt[x]++`, `ff[cnt[x]]++`, `maxf = max(maxf, cnt[x])`. If any shape holds for L = i + 1, record L.

For 2 2 1 1 5 3 3: maxf = 2, ff[2] = 3, so ff[2]·2 + 1 = 7 = L (shape 2).

## Why it works
Suppose removing one element leaves every value at the same count f. Look at the element removed:

- its value had count 1 and is now gone, while every other value has count f: that is shape 2 (or shape 1 when f = 1);
- its value had count f + 1 and every other value has f: that is shape 3 (and shape 1 when f = 0, i.e. the prefix was one single element).

So every good prefix has one of the three shapes. Each equation compares the total that its shape implies with L. Since the counts always add up to L, an equality leaves no room for any value at some other count, so every prefix that passes a check really is good.

A prefix with one distinct value, like 7 7 7, is shape 3: ff[maxf − 1] counts no values, so 0 · (maxf − 1) + maxf = L.

## Complexity
O(n) expected time and memory.

## Pitfalls
- Shape 3 with maxf = 1 would read ff[0]; ff[0] holds junk from the decrements, but shape 1 already covers maxf = 1, so check shape 1 first (or ignore ff[0]).
- "Remove exactly one" includes the case where the prefix becomes empty: L = 1 is always good.
