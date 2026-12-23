## Intuition
You cannot know whether a character repeats until you have seen the whole string. So make two passes: count first, then look for the first count of 1.

## Approach
Pass 1: `cnt[c − 'a']++` for every character. Pass 2: walk from the left and return the first index `i` with `cnt[s[i] − 'a'] == 1`. If none, print −1.

## Why it works
After pass 1 every counter is final. Pass 2 checks positions in order, so the first hit is the first unique character.

## Complexity
Time $O(n)$, space $O(26)$.

## Pitfalls
- Checking each character against all others is $O(n^2)$: 10¹⁰ steps for n = 10⁵.
- In pass 2, walk the string, not the 26 counters: the answer is the first *position*, not the first letter of the alphabet.
