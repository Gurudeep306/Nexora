## Intuition
No clever idea is needed; the difficulty is not making mistakes. Keep four borders, `top`, `bottom`, `left`, `right`, walk one ring, then pull every border in by one.

## Approach
While top ≤ bottom and left ≤ right:
1. Top row, left → right.
2. Right column, top + 1 → bottom.
3. If top < bottom: bottom row, right − 1 → left.
4. If left < right: left column, bottom − 1 → top + 1.
5. Move all four borders inwards.

## Why it works
Each ring visits every cell on its border once. Steps 3 and 4 are guarded so a ring that is a single row or a single column is not walked back over: without the guards, a middle row would be printed twice.

## Complexity
O(R·C) time; O(1) extra memory besides the output.

## Pitfalls
- Test 1 × C, R × 1 and odd squares: the leftover middle row or column is where duplicates appear.
- Talk through the four borders out loud; interviewers watch the off-by-ones.
