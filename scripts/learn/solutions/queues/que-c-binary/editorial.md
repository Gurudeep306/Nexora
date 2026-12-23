## Intuition
Every binary number after 1 is a shorter binary number with a `0` or a `1` added at the end. Numbers with fewer digits are smaller, and among equal lengths, `x0` comes before `x1`. A queue hands them out in exactly that order: shorter ones first, each followed later by its two children.

## Approach
Start the queue with `"1"`. Repeat n times: dequeue x, print it, enqueue `x + "0"` and `x + "1"`.

## Why it works
This is a breadth-first walk of the binary tree whose root is 1 and whose children are 2x and 2x + 1. A queue visits that tree level by level, left to right, which is the order 1, 2, 3, … because the level is the number of digits.

## Complexity
n dequeues and 2n enqueues of strings of at most about 15 characters: $O(n \log n)$ characters in total. Memory is the same.

## Pitfalls
- Stop after printing n strings; the queue still holds the strings that follow.
- In JavaScript, avoid `shift()` on a big array: keep a head index.
