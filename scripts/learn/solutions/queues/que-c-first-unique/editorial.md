## Intuition
The answer is the oldest letter that has been seen only once. Keep letters in a queue in arrival order. A letter that is repeated can never be unique again, so once it reaches the front it can be thrown away for good.

## Approach
Count each letter. For every new letter: add one to its count and enqueue it. Then dequeue while the front letter's count is more than 1. The front is the answer, or `#` if the queue is empty.

## Why it works
The queue keeps arrival order, so the first letter in it with count 1 is the first unique letter. Letters in front of it all have count > 1, and counts never go down, so removing them loses nothing. Letters behind the front are not checked until they reach the front, and they do not need to be.

## Complexity
Each letter is enqueued once and dequeued at most once: $O(n)$ time and $O(n)$ memory (the counts take 26 cells).

## Pitfalls
- Scanning the whole prefix for each letter is $O(26n)$ at best with counts and $O(n^2)$ without: the queue gives the answer directly.
- Only the front is cleaned. A repeated letter in the middle stays until it reaches the front; that is fine.
