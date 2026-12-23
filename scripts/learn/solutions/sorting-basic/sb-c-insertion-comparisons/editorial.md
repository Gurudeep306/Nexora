## Intuition
For each key, insertion sort makes one comparison per shift, plus one more comparison that stops it, unless the key reaches the front (then it stops because j < 0, without comparing). Shifts in total equal the inversions.

## Approach
Answer = inversions + (n − 1) − (number of keys that reach the front). A key reaches the front exactly when it is strictly smaller than every value before it, a new running minimum. Count inversions with a double loop (n ≤ 2000) and running minima with one pass. Simulating insertion sort and counting is equally fine.

For 5 2 4 6 1 3: 9 inversions, n − 1 = 5, and 2 and 1 are new minima, so 9 + 5 − 2 = 12.

## Why it works
Key i is compared with each value it shifts past (those are the bigger values in front, one inversion each) and then with the first value ≤ key, if there is one. There is none only when every earlier value is bigger, that is, when key is a new strict minimum.

## Complexity
O(n²) time with the double loop.

## Pitfalls
- An equal earlier value stops the key, so "new minimum" means strictly smaller.
- Do not count the j ≥ 0 bound checks; only comparisons of key with array values.
