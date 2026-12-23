## Intuition
Fix the bottom row of the rectangle. Above each column, count how many 1s stand in a row ending at this row: that is a histogram. The best rectangle with this bottom row is the largest rectangle in that histogram, which we already solve in $O(c)$.

## Approach
Keep `h[j]`. For each row: `h[j] = h[j] + 1` if the cell is 1, else 0. Run the histogram stack on `h` and keep the best area over all rows.

## Why it works
Every all-ones rectangle has a bottom row. With that row fixed, the rectangle is a set of consecutive columns whose height is at most the smallest `h[j]` among them, which is exactly a rectangle under the histogram. Trying every bottom row covers every rectangle.

## Complexity
$O(r \cdot c)$ time, $O(c)$ memory.

## Pitfalls
- Not resetting `h[j]` to 0 on a 0 cell: the column count must be consecutive.
- Rebuilding the heights from scratch for each row: $O(r^2 c)$.
