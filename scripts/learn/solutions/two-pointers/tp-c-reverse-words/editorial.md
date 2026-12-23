## Intuition
Reversing the whole line puts the words in the right order, but each word is now spelled backwards. Reversing each word again fixes the spelling. Both steps are the opposite-ends reversal.

## Approach
1. Reverse the whole character array with two pointers.
2. Walk it; for each maximal run of letters (a word) reverse that run in place.

"the sky is blue" → "eulb si yks eht" → "blue is sky the".

## Why it works
Reversing the whole line maps word k (from the front) to position k from the back, with its letters reversed. Reversing each word restores its letters without moving it.

## Complexity
O(n) time, O(1) extra memory beyond the character array. (Splitting into a list of words and joining it backwards is also O(n), with O(n) memory.)

## Pitfalls
- Reverse each word using its own start and end, found by scanning for spaces.
- The last word ends at the end of the line, not at a space.
