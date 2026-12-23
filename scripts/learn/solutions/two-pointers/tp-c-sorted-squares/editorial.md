## Intuition
Squaring breaks the order only for negative numbers: −4 squared is bigger than 3 squared. But the biggest square is always at one of the two **ends** (the most negative or the most positive value). So fill the answer from the back.

## Approach
lo = 0, hi = n − 1. For w from n − 1 down to 0: if |a[lo]| > |a[hi]|, out[w] = a[lo]², lo += 1; else out[w] = a[hi]², hi −= 1.

For −4 −1 0 3 10: 100 (10), 16 (−4), 9 (3), 1 (−1), 0: written backwards gives 0 1 9 16 100.

## Why it works
The values still unused are a[lo..hi], a sorted range. The largest absolute value in a sorted range is at one of its ends, so the larger end square is the largest remaining square, and it belongs in the last free slot.

## Complexity
O(n) time and O(n) for the output; no sort needed.

## Pitfalls
- Squares reach 10⁸: fine in 32 bits here, but use 64-bit if values can reach 10⁵ or more.
- Filling from the front does not work: the smallest square can be anywhere in the middle.
