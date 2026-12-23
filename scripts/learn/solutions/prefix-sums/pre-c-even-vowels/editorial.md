## Intuition
Only the parity of each vowel count matters. Five vowels give a 5-bit mask: bit v is 1 when vowel v has appeared an odd number of times so far. A substring is good when the mask is the same at both ends.

## Approach
`first[mask]` for the 32 masks, with first[0] = −1 and the rest unseen. For each letter, flip its bit if it is a vowel; if the mask was seen, best = max(best, j − first[mask]); otherwise record first[mask] = j.

For "bcbcbc" the mask stays 0: the whole string, length 6.

## Why it works
Between positions i < j, vowel v appears an even number of times ⇔ its parity bit is equal at i and j. All five bits equal ⇔ equal masks. The earliest position with that mask gives the longest substring ending at j.

## Complexity
O(n) time, O(32) memory.

## Pitfalls
- Non-vowels do not change the mask, but they still extend the substring.
- Initialise first[0] = −1, not 0, or a good prefix loses one letter.
