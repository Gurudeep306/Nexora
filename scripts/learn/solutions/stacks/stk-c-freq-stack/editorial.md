## Intuition
Think of one stack **per frequency level**. When a value is pushed for the 3rd time, it goes on the level-3 stack. The most frequent value nearest the top is then simply the top of the highest non-empty level.

## Approach
Keep `freq[x]`, a list of stacks `group[f]`, and `maxf`. Push `x`: `f = ++freq[x]`, push `x` on `group[f]`, raise `maxf`. Pop: take `x` from `group[maxf]`, `freq[x]--`, and if that level is now empty, `maxf--`.

## Why it works
A value with frequency `f` sits on levels `1..f`, once each, in push order. The top of level `maxf` is the most recent push among the values with the highest frequency, which is exactly the tie-break. After popping it, its copies on lower levels stay, which matches its new, lower frequency. `maxf` only ever drops by one, because the popped value still sits on level `maxf − 1`.

## Complexity
$O(1)$ per operation (hash map), $O(q)$ memory.

## Pitfalls
- Moving a value between levels: never needed; each level keeps its own copy.
- Searching for the maximum frequency each time.
