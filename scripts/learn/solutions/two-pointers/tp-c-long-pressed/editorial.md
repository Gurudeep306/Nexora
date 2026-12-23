## Intuition
Walk both words together. Each typed letter is either the next letter of the name, or a repeat of the letter just typed (a long press). Anything else is impossible.

## Approach
i = 0 in name. For each position j of typed:
- if i < |name| and name[i] = typed[j], match it: i += 1;
- else if j > 0 and typed[j] = typed[j − 1], it is a long press: skip it;
- else print NO.
At the end print YES only if i = |name| (every letter of the name was typed).

For name "alex", typed "aaleex": a, (a repeat), l, e, (e repeat), x: YES.

## Why it works
Preferring a match over a long press is safe: if typed[j] equals name[i] and also repeats typed[j − 1], matching it now consumes a name letter that must be typed at some point anyway, and the remaining repeats can still be long presses. The loop rejects exactly the letters that are neither.

## Complexity
O(|name| + |typed|) time, O(1) memory.

## Pitfalls
- "abc" vs "abcc" is YES, but "abc" vs "abcd" is NO.
- Forgetting the final check i = |name|: "aab" vs "ab" must be NO.
