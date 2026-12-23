## Intuition
The point shared by the most intervals can always be taken at some interval's start: sliding a point left to the nearest start never loses an interval. So sweep the starts in order with a running count; the coordinates never need to fit in an array.

## Approach
Sort starts S and ends E. Walk S with a pointer j into E. Before counting a start x, drop every interval with end < x (both ends are included). Count x, and if the count beats the best, record it and x.

For [1, 4], [3, 6], [5, 8], [6, 6]: at 3 the count is 2; at 5, [1, 4] is over and the count is 2; at 6, three intervals meet ([3, 6], [5, 8], [6, 6]). Print 3 6.

## Why it works
After counting x, the count is the number of intervals with s ≤ x ≤ e. Between two consecutive starts no interval begins, so the count can only fall: the maximum is reached at a start. Starts are visited in increasing order and the best only changes on a strictly larger count, so the smallest point is kept.

## Complexity
O(n log n) for the sorts, O(n) for the sweep, whatever the size of the coordinates.

## Pitfalls
- Ends equal to x still contain x: drop only ends strictly less than x.
- Coordinates up to 10¹⁸ need 64-bit integers, and BigInt in JavaScript.
