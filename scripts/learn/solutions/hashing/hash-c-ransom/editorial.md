## Intuition
The note is possible exactly when, for every letter, the magazine has at least as many copies as the note needs.

## Approach
Count the magazine's letters. For each letter of the note, take one away; if a count would go below zero, print NO. Otherwise print YES.

## Why it works
Each letter of the note uses up one matching magazine letter, and letters of different kinds never compete, so a shortage of any one letter is the only way to fail.

## Complexity
O(|note| + |magazine|) time, O(26) memory.

## Pitfalls
- It is not an anagram check: the magazine may have extra letters.
- "aa" from "ab" fails: one 'a' cannot be used twice.
