## Intuition
In a preorder, after you move into some node's right subtree, nothing smaller than that node may appear again. Keep a lower bound: the last node whose right side you entered. A stack of the nodes whose right side is still open tells you when you enter one: a value larger than the top of the stack climbs up past it.

## Approach
Keep a stack (decreasing from bottom to top) and `low = −∞`.
For each value x:
1. If x < low, answer `NO`.
2. While the stack top is smaller than x, pop it into `low` (x is in that node's right subtree).
3. Push x.
If every value passes, answer `YES`.

`8 5 10 7`: 8, 5 pushed; 10 pops 5 and 8 (low = 8); 7 < 8: `NO`. In a real BST, 7 would have to come before 10.

## Why it works
The stack holds the current path's nodes whose right subtree has not started. Popping exactly the nodes smaller than x moves to the right side of the deepest of them, which is where x must go; from then on every value must exceed that node, which is what `low` enforces. If no value breaks the bound, inserting the values in order builds a BST with exactly this preorder.

## Complexity
O(n): each value is pushed and popped at most once.

## Pitfalls
- The bound is the last popped value, not the stack top.
- Checking only that the right part is larger after splitting at the root is O(n²) on chains; the stack keeps it linear.
