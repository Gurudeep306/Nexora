## Intuition
If only the entries with a_i ≤ m were in the trie, a query would be the ordinary maximum-XOR walk. So answer the queries offline in increasing m: sort the entries, sort the queries by m, and before each query insert every entry that has become allowed.

## Approach
1. Sort a. Sort the queries by m, remembering their positions.
2. For each query (x, m) in that order: insert the next entries while a[k] ≤ m. If nothing has been inserted, the answer is −1; otherwise walk the trie preferring the opposite bit of x.
3. Print the answers in the original order.

For a = `0 1 2 3 4` and query (5, 6): all five entries are allowed, and the best partner of 5 = 101 is 2 = 010, giving 7.

## Why it works
When a query is answered, the trie holds exactly the entries ≤ m (entries are inserted in increasing order and queries come in increasing m). The greedy walk then finds the best partner among them.

## Complexity
O((n + q) log + (n + q) · 30) time: two sorts plus 30 steps per insert and query.

## Pitfalls
- Remember each query's position before sorting.
- Values up to 10⁹ need 30 bits.
