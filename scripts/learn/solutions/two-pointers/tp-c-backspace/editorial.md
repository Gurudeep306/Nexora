## Intuition
A backspace deletes the character **before** it, so reading from the back tells you right away which characters survive: count pending backspaces and skip that many characters.

## Approach
Pointers i and j start at the ends of the two lines. Repeat:
1. Move i left to the next surviving character: on `#` add 1 to a skip count; on a letter with skip > 0, use one skip; stop at a letter with skip = 0. Do the same for j.
2. If either line is used up, the answer is YES only if both are.
3. If the two surviving letters differ, NO; otherwise move both left and repeat.

"ab#c" and "ad#c": from the back both give c, then a (b and d are erased): YES.

## Why it works
Scanning from the back, a letter survives exactly when the backspaces after it are all used up by letters after it. The skip count tracks those unused backspaces, so the pointers visit the surviving letters of each line from last to first, and the lines are equal exactly when these sequences match.

## Complexity
O(n + m) time, O(1) extra memory. (Building both texts with a stack is simpler and O(n + m) memory.)

## Pitfalls
- A backspace on empty text does nothing: "#a" types "a".
- Comparing from the front does not work: a later `#` can delete a letter you already compared.
