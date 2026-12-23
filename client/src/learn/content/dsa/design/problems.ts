import { codeQ } from '../../assemble'

const T = 'design'

/** Judged coding problems for every design lesson (scripts/learn/problems/design.py). */
export const codeQuestions = [
  codeQ(T, 'des-c-bank', 'thinking-in-apis', 'A simple bank', 'easy', 'Check every account number and balance first; write only when the whole call is valid.'),
  codeQ(T, 'des-c-browser', 'thinking-in-apis', 'Browser history', 'easy', 'One array, a cursor cur and the last valid index last; a visit sets last = cur.'),
  codeQ(T, 'des-c-parking', 'thinking-in-apis', 'A parking lot', 'easy', 'Three counters, one per size: park refuses when its counter is zero.'),
  codeQ(T, 'des-c-ordered-stream', 'thinking-in-apis', 'An ordered stream', 'easy', 'Store each value at its id; a pointer walks forward over filled slots and releases them.'),
  codeQ(T, 'des-c-lru', 'lru-cache', 'LRU cache', 'medium', 'A map from key to node plus a doubly linked list; every use moves the node to the back, evict from the front.'),
  codeQ(T, 'des-c-lru-misses', 'lru-cache', 'Page faults under LRU', 'medium', 'Simulate the cache; count a fault each time the page is not in it.'),
  codeQ(T, 'des-c-lru-bytes', 'lru-cache', 'LRU cache with a byte budget', 'hard', 'Track the total size; evict from the front while the total is over the budget.'),
  codeQ(T, 'des-c-first-unique-num', 'lru-cache', 'First unique number', 'medium', 'A linked list of numbers seen once and a map of counts; a repeat unlinks its node in O(1).'),
  codeQ(T, 'des-c-lfu', 'lfu-cache', 'LFU cache', 'hard', 'A recency list per use count, plus minf; a touch moves a key up one bucket.'),
  codeQ(T, 'des-c-all-one', 'lfu-cache', 'Counts in O(1): max and min', 'hard', 'A sorted list of count buckets; counts change by one, so a key moves only to a neighbouring bucket.'),
  codeQ(T, 'des-c-freq-tracker', 'lfu-cache', 'Frequency tracker', 'medium', 'Keep the count of each number and the count of each count.'),
  codeQ(T, 'des-c-peeking', 'iterators', 'A peeking iterator', 'easy', 'Cache the next value; peek reads it, next returns it and refills the cache.'),
  codeQ(T, 'des-c-flatten', 'iterators', 'Flatten a nested list', 'medium', 'A stack of (list, index) pairs; go into an inner list, pop a list when it is used up.'),
  codeQ(T, 'des-c-zigzag', 'iterators', 'Zigzag over k lists', 'easy', 'A queue of the lists that still have values: take one value, put the list back if it has more.'),
  codeQ(T, 'des-c-bst-iter', 'iterators', 'An iterator over a BST', 'medium', 'Push the left path; next pops a node and pushes the left path of its right child.'),
  codeQ(T, 'des-c-rle', 'iterators', 'Run-length iterator', 'medium', 'A pointer to the current run and how much of it is left; skip runs that are used up.'),
  codeQ(T, 'des-c-hashmap', 'hash-map', 'A hash map from scratch', 'medium', 'An array of buckets, each a chain of (key, value) pairs; hash by key mod the bucket count.'),
  codeQ(T, 'des-c-linear-probe', 'hash-map', 'Open addressing with linear probing', 'medium', 'Start at the home slot and step forward, wrapping round, until the key or an empty slot.'),
  codeQ(T, 'des-c-randomized-set', 'hash-map', 'Insert, delete, pick at random in O(1)', 'medium', 'An array plus a map to each value’s index; remove swaps with the last element and pops.'),
  codeQ(T, 'des-c-two-sum-design', 'hash-map', 'Two sum as a class', 'medium', 'Keep counts; for each distinct x, look for sum − x, needing two copies when they are equal.'),
  codeQ(T, 'des-c-hit-counter', 'rate-limiters', 'Hits in the last five minutes', 'easy', 'A queue of hit times; drop from the front everything ≤ t − 300.'),
  codeQ(T, 'des-c-sliding-limiter', 'rate-limiters', 'Rate limiter: a sliding log', 'medium', 'A queue per user of allowed times; drop old ones, allow if fewer than k remain, log only allowed requests.'),
  codeQ(T, 'des-c-token-bucket', 'rate-limiters', 'Rate limiter: a token bucket', 'medium', 'Refill by elapsed time × rate, capped at the capacity, then spend if there are enough tokens.'),
  codeQ(T, 'des-c-time-map', 'rate-limiters', 'A time-based key-value store', 'medium', 'Per key, a list of (time, value) in time order; binary-search the last time ≤ t.'),
  codeQ(T, 'des-c-snapshot', 'rate-limiters', 'A snapshot array', 'hard', 'Per cell, a list of (snapshot id, value) changes; get binary-searches the last change ≤ the id.'),
  codeQ(T, 'des-c-twitter', 'feeds-leaderboards', 'A news feed', 'hard', 'Each user keeps posts newest first; a feed merges the followed users’ lists with a heap.'),
  codeQ(T, 'des-c-leaderboard', 'feeds-leaderboards', 'A leaderboard', 'medium', 'A map of scores; top k sums the k largest, kept in a min-heap of size k.'),
  codeQ(T, 'des-c-stock', 'feeds-leaderboards', 'Stock prices with corrections', 'hard', 'Heaps of (price, time); pop entries whose price no longer matches the map (lazy deletion).'),
  codeQ(T, 'des-c-autocomplete', 'feeds-leaderboards', 'Search suggestions', 'medium', 'Sort the words; binary-search the first word ≥ the prefix and read up to three that match.'),
  codeQ(T, 'des-c-top-words', 'feeds-leaderboards', 'Trending words', 'hard', 'Count words, then keep the k best in a heap ordered by count and then alphabetically.'),
]
