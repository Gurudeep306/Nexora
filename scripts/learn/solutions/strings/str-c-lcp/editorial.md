## Intuition
The common prefix can only shrink as you meet more words. Start with the first word as the candidate and cut it down against each next word.

## Approach
`p = words[0]`. For each other word `w`, find the first position where `p` and `w` differ (or one ends) and cut `p` there. At the end, print `p`, or `-` if it is empty.

## Why it works
After processing k words, `p` is the longest common prefix of those k words: a prefix common to all of them is a prefix of the old `p` and of `w`, and the cut keeps exactly the longest such string.

## Complexity
Time $O(S)$ where S is the total length of the words (each character is compared at most once per word), space $O(L)$.

## Pitfalls
- Stop early when `p` becomes empty: no later word can extend it.
- A word shorter than `p` cuts `p` to its own length.
