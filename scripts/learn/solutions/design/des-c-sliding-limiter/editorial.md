## Intuition
This is the hit counter, once per user, with a limit. Each user has a queue of the times of their **allowed** requests. A new request first drops the times that left the window; if fewer than k remain, it is allowed and joins the queue.

## Approach
- `log[user]`: a queue of times.
- Request `user t`: pop from the front while the front is `≤ t − w`. If the size is now `< k`, push t and print `true`; else print `false`.

## Why it works
After the pops, the queue holds exactly the user's allowed requests in `(t − w, t]`, because times never decrease. Refused requests are never pushed, so they never count against the limit. Each queue holds at most k times.

## Complexity
$O(1)$ amortised per request (plus hashing the name), $O(\text{users} \cdot k)$ memory at most. This "sliding log" is exact; a fixed-window counter uses less memory but lets up to 2k requests through around a window edge.

## Pitfalls
- Do not count refused requests.
- A time exactly `t − w` is outside the window.
- Users are independent: one user's burst must not block another.
