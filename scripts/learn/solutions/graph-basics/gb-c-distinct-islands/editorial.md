## Intuition
Two islands have the same shape when one is the other slid over. So describe each island **relative to an anchor**: take its first cell in reading order (top row, then leftmost) as (0, 0), and write every cell as an offset from it. Sliding an island changes its anchor but not the offsets. Sort the offsets so the description does not depend on the order the flood found them, and put each description into a set. The set's size is the answer.

## Approach
Scan the grid. At each unvisited land cell (r, c), flood its island and collect `(y − r, x − c)` for every cell. Sort the list and insert it into a set of shapes. Print the set's size.

## Why it works
The scan meets every island first at its top-left-most cell in reading order, and sliding preserves which cell that is, so two slid copies get the same anchor relative to their shape and the same set of offsets. Conversely, equal offset sets mean that placing one anchor on the other lays every cell exactly on a cell of the other: the islands are slides of each other. Sorting makes equal sets compare equal as lists.

## Complexity
$O(RC \log(RC))$ in the worst case because of sorting each island's cells; hashing the shapes is linear in their total size.

## Pitfalls
- Using absolute positions instead of offsets: two copies of a shape in different places would never match.
- Recording cells in flood order without sorting can work, but only if every flood tries the directions in exactly the same order and you also record where it backtracks. Sorting the offsets removes that fragile detail.
- Comparing only sizes or bounding boxes: an L of 3 cells and its mirror image have the same size and the same 2 × 2 box, but different shapes.
- Turning or flipping is *not* allowed here: an L and a mirrored L are different shapes.
