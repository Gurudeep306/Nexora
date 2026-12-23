## Intuition
Only requests from the last 3000 ms matter. Keep them in a queue: new requests join at the back, and requests that have become too old leave from the front. Because times only grow, a request that is too old now stays too old forever.

## Approach
For each time t: enqueue t, then dequeue from the front while the front is older than t − 3000. The answer is the queue's size. With the times already in an array, the queue is just a `head` index into it.

## Why it works
Times increase, so the queue holds times in increasing order and the old ones are all at the front. Once `front ≥ t − 3000`, every later time in the queue is also in range. Each request is enqueued once and dequeued at most once.

## Complexity
$O(n)$ time over all requests (each leaves the queue at most once) and $O(n)$ memory.

## Pitfalls
- The range is inclusive: a request at exactly t − 3000 still counts.
- Counting from scratch for every request is $O(n^2)$ and too slow for 2·10⁵ requests.
