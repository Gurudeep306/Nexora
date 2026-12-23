## Intuition
Typing is a stack: each letter goes on top, and backspace removes the top letter. So replay each line on a stack and compare what is left.

## Approach
For each line, walk its characters. A letter is pushed; `#` pops if the stack is not empty. Then compare the two stacks as strings.

## Why it works
After each keystroke the stack holds exactly the text on the screen: a letter appends to the end of the text, and backspace deletes the last character, which is the top of the stack.

## Complexity
$O(n + m)$ time and $O(n + m)$ memory. (Walking both strings from the right with a skip counter gets $O(1)$ memory; the stack version is the one to understand first.)

## Pitfalls
- Backspace on an empty screen does nothing; do not pop an empty stack.
- Comparing the raw lines instead of the typed results.
