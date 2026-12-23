## Intuition
A number is smaller when its **leftmost** digits are smaller. So whenever a digit is bigger than the digit right after it, deleting the bigger one helps the most. Keep the kept digits on a stack: a new smaller digit pops bigger digits off the top while deletions are left.

## Approach
For each digit `d`: while `k > 0` and the top is greater than `d`, pop and `k--`. Push `d`. If deletions are left at the end, cut them from the end (the stack is non-decreasing there). Strip leading zeros; print `0` if nothing is left.

## Why it works
The first position where the kept digits can be made smaller decides the comparison. Popping a bigger digit when a smaller one follows lowers the earliest possible position, and no later choice can undo that gain. When the stack never decreases, the largest digits are at the end, so cutting the tail is best.

## Complexity
$O(n)$: each digit is pushed and popped at most once.

## Pitfalls
- Forgetting the leftover `k` at the end (`123456 3` must give `123`).
- Leading zeros: `10200 1` gives `200`, not `0200`.
- An empty result must print `0`.
