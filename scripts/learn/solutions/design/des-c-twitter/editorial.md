## Intuition
Each user's own posts are already sorted by time (they are appended as they happen). A feed is the newest 10 posts across several sorted lists: a k-way merge. Put the newest post of each list in a max-heap by time; pop the newest, then push the next-newest post from the same list. Stop after 10.

## Approach
- `posts[u]`: list of `(time, id)`; a global clock gives each post its time.
- `follows[u]`: a set (following yourself is ignored).
- `feed u`: for every v in `follows[u] ∪ {u}` with posts, push `(time of last post, v, index)`. Pop up to 10 times; after popping `(·, v, j)`, push `(time of posts[v][j − 1], v, j − 1)` if j > 0.

## Why it works
The heap always holds the newest not-yet-taken post of each list, so its top is the newest post overall that is not yet in the feed. That is exactly the merge order, newest first.

## Complexity
`post`, `follow`, `unfollow`: $O(1)$. `feed`: $O(f + 10 \log f)$ for f followed users. Real systems often push posts into followers' feeds when they are written ("fan-out on write") so reading is cheap; this solution is "fan-out on read".

## Pitfalls
- Your own posts are in your feed even though you do not follow yourself.
- After unfollowing, that user's posts leave the feed at once.
- Do not sort all posts of all followed users: a user with a million posts would make every feed slow.
