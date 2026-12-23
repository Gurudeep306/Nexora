## Intuition
Split the line at spaces, reverse each word on its own, and join them back with single spaces.

## Approach
Read the whole line. For each word, write its letters from last to first. Join with spaces.

Example: `code every day` → `edoc yreve yad`.

## Why it works
Words are separated by single spaces, so splitting and joining with one space rebuilds the same layout with each word reversed.

## Complexity
O(length of the line).

## Pitfalls
- Reversing the whole line also reverses the order of the words: that is a different task.
- Reading word by word and printing each followed by a space leaves a trailing space.
