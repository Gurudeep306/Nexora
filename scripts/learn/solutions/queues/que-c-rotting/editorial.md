## Intuition
Rot spreads in waves: minute 1 reaches the neighbours of the first rotten oranges, minute 2 their neighbours, and so on. That is a breadth-first search started from **all** rotten oranges at once, and a queue serves the waves in order.

## Approach
Enqueue every rotten orange with time 0 and count the fresh ones. Dequeue (cell, t); for each fresh neighbour, mark it rotten, count one less fresh, and enqueue it with t + 1. The answer is the largest t dequeued, or −1 if fresh oranges remain.

## Why it works
The queue holds cells in non-decreasing time, so a cell is first reached at the earliest minute any rot can reach it. Marking a cell rotten when it is enqueued makes sure each orange is processed once.

## Complexity
Every cell is enqueued at most once and checks four neighbours: $O(rc)$ time and memory.

## Pitfalls
- Start the search from all rotten oranges together; running one search per rotten orange is slower and gives wrong times.
- No fresh oranges at all: the answer is 0, even when there is no rotten orange.
- Mark when enqueuing, not when dequeuing, or a cell can enter the queue twice.
