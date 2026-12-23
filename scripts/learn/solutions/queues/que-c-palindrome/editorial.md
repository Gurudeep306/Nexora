## Intuition
A palindrome's first and last characters match, then the second and second-last, and so on. A deque hands out both ends: take one from the front and one from the back and compare them.

## Approach
Put every letter and digit of the line into a deque, lower-cased. While the deque holds two or more characters, pop one from each end; if they differ, print `NO`. If the loop ends, print `YES`. (Two indices moving toward each other do the same job without the deque.)

## Why it works
Each step compares a character with its mirror position in the cleaned string and then removes both, so the remaining deque is the inner part that still has to be checked. A string of 0 or 1 characters is a palindrome.

## Complexity
$O(n)$ time and $O(n)$ memory (or $O(1)$ extra with two indices).

## Pitfalls
- The line contains spaces: read the whole line, not one word.
- Digits count, and case does not: `0P` is not a palindrome, `Aa` is.
- A line with no letters or digits at all is a palindrome.
