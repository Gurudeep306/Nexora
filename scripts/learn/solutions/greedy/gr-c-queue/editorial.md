## Intuition
Short people are invisible to tall people: inserting a short person anywhere never changes a taller person's k. So place people from tallest to shortest. When a person is placed, everyone already in the line is at least as tall, so their k is exactly their position.

## Approach
Sort by height descending, and by k ascending on equal heights. Insert each person at index k of the list being built. Print the list.

Example: (7,0) (7,1) (6,1) (5,0) (5,2) (4,4) → insert in that order → `5 0, 7 0, 5 2, 6 1, 4 4, 7 1`.

## Why it works
When person (h, k) is inserted, every person already in the list has height ≥ h (equal heights come in order of k, and the earlier one has a smaller k so it stands in front). Putting the person at index k gives exactly k such people in front. Later insertions are all shorter than h, so they never change this person's count. The input comes from a real queue, so index k always exists.

## Complexity
$O(n^2)$ time from list insertions, fine for n ≤ 2000. (A Fenwick tree makes it $O(n \log n)$.)

## Pitfalls
- On equal heights sort by k ascending, or the second person would be counted wrongly.
