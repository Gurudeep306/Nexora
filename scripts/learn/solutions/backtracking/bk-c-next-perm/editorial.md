## Intuition
The longest decreasing tail of the sequence is already as large as it can be, so the change must happen just before it. Bump that number up by the smallest possible amount, then make the tail as small as possible.

## Approach
1. Find the largest i with `a[i] < a[i + 1]`. If there is none, the sequence is the largest: reverse it all and stop.
2. Find the largest j with `a[j] > a[i]` (inside the tail).
3. Swap a[i] and a[j].
4. Reverse the tail after i (it is decreasing, so reversing sorts it).

## Why it works
Positions before i cannot change, because the tail after them cannot grow. Position i must grow, and the smallest growth is the smallest tail value above a[i], which is a[j] because the tail is decreasing. After the swap the tail is still decreasing, and its smallest arrangement is the increasing one, which the reversal gives.

## Complexity
$O(n)$ time, $O(1)$ extra space.

## Pitfalls
- Use `>=` when skipping the tail (`a[i] >= a[i + 1]`) and `<=` when looking for j, or repeated values break it.
- The wrap-around case (already largest) must print the sorted sequence.
