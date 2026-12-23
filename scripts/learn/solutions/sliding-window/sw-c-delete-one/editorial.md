## Intuition
After deleting one element, a run of 1s comes from a stretch of the original array that contains at most one 0: delete that 0 (or, if the stretch is all 1s, delete one of its 1s). Either way the run is the stretch's length minus one.

## Approach
Find the longest window with at most one zero (grow, and shrink while there are two zeros). The answer is its length − 1.

For 0 1 1 1 0 1 1 0 1: the window 1 1 1 0 1 1 has one zero and length 6, so deleting that zero leaves 5 ones in a row.

## Why it works
Any run of 1s of length L after one deletion lies inside an original stretch of length L + 1 that has at most one zero (the deleted element is in it or right next to it). Conversely every stretch with at most one zero gives a run of length − 1. So the best run is the longest such stretch minus one. Deleting is mandatory, so an all-ones array of length n gives n − 1.

## Complexity
O(n) time, O(1) memory.

## Pitfalls
- All 1s: the answer is n − 1, not n, because one element must go.
- A single 0 gives 0.
