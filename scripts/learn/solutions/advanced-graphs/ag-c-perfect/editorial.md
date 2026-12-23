## Intuition
Every worker gets a different job exactly when the maximum matching has size n. So find the maximum matching and compare.

## Approach
Run Kuhn's algorithm with workers on the left and jobs on the right. Print YES if all n workers were matched, otherwise NO.

## Why it works
A matching of size n uses n different jobs, one per worker, which is exactly the assignment asked for; if the maximum is smaller, no assignment exists. Hall's theorem gives the reason in words: some group of k workers can do fewer than k jobs between them.

## Complexity
$O(n \cdot m)$ time, $O(n + m)$ memory.

## Pitfalls
- Each worker having at least one job is not enough: two workers may share their only job.
- You can stop at the first worker who cannot be matched.
