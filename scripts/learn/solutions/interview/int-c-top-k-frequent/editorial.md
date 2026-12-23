## Intuition
Two jobs: count each song, then pick the k biggest counts. Counting is a hash map. For picking, sorting all distinct songs by (count desc, song asc) is simple and fast enough; a heap of size k or buckets by count are the follow-ups an interviewer may ask for.

## Approach
Count with a map. Sort the (song, count) pairs by count descending, then song ascending. Print the first k songs.

Example: `1 1 1 2 2 3`, k = 2 → `1 2`.

## Why it works
The sort order is exactly the order the statement asks for, ties included, so its first k entries are the answer.

## Complexity
O(n + d log d) time for d distinct songs, O(d) memory. Say the trade-off: a size-k heap gives O(d log k); bucket sort by count gives O(n).

## Pitfalls
- Leaving ties in hash-map order: the statement fixes them (smaller song first).
- Sorting by count ascending by mistake: check with the sample.
