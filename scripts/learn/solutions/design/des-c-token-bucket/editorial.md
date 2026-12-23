## Intuition
Refilling the bucket every second would need a timer. Instead, refill lazily: when a request arrives, work out how many tokens were added since the last request, `(t − last) · r`, capped at C. Then spend if there are enough.

## Approach
- `tokens = C`, `last = 0`.
- Request at t with cost c: `tokens = min(C, tokens + (t − last) · r)`, `last = t`. If `tokens ≥ c`, spend c and print `true`; else `false`.

## Why it works
Between two requests nothing reads the bucket, so filling it all at once at the next request gives the same number as filling it second by second, as long as the cap is applied (the bucket stops gaining at C either way). A refused request spends nothing.

## Complexity
$O(1)$ per request and $O(1)$ memory. A token bucket allows bursts of up to C at once and an average rate of r: that is why APIs use it.

## Pitfalls
- `(t − last) · r` can reach $10^{18}$: use 64-bit, and cap at C.
- Update `last` even when the request is refused.
- Several requests can share a time: the refill is then 0.
