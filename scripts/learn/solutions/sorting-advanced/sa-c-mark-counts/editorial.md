## Intuition
Marks are whole numbers from 0 to 100, so there are only 101 possible values. One counter per mark replaces all comparisons: this is the counting step of counting sort.

## Approach
Make an array cnt[0..100] of zeros. For every mark x, add 1 to cnt[x]. Then walk m from 0 to 100 and print "m cnt[m]" whenever cnt[m] > 0.

For 67 45 67 100 45 45 0: 0 once, 45 three times, 67 twice, 100 once.

## Why it works
cnt[m] ends as the number of marks equal to m, and walking m upwards lists the marks in increasing order.

## Complexity
O(n + 101) time and O(101) memory: linear, no sorting.

## Pitfalls
- Skip marks with a count of 0.
- Size the array 101, not 100: both 0 and 100 are valid marks.
