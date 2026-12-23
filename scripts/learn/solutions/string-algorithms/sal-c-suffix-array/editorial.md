## Intuition
Sorting the suffixes with a normal sort compares whole strings, up to $n$ letters per comparison: $O(n^2 \log n)$ on `aaaa…`. Prefix doubling never compares long strings. After round $k$ every suffix has a **rank** that orders it by its first $2^k$ letters. The first $2^{k+1}$ letters of suffix $i$ are its first $2^k$ letters followed by the first $2^k$ letters of suffix $i + 2^k$, so the pair (rank of $i$, rank of $i + 2^k$) orders them by $2^{k+1}$ letters. Comparing a pair of small numbers is $O(1)$.

## Approach
1. Append `$` (smaller than every letter) and sort the **cyclic shifts** of `s$`; the `$` makes the shift order equal the suffix order.
2. Round 0: counting sort by the first letter, give equal letters equal classes.
3. Round with length $h$: the shifts are already sorted by their second half (that is the previous order shifted by $h$), so one stable counting sort by the first half's class sorts them by the pair. Then renumber the classes.
4. Stop when all classes differ. Drop the shift that starts with `$`.

Example `banana`: after sorting by 1, 2, 4 letters the order is `a, ana, anana, banana, na, nana`: `5 3 1 0 4 2`.

## Why it works
Induction on the rounds: if the classes order the shifts by their first $h$ letters, then sorting by (class of $i$, class of $i+h$) orders them by their first $2h$ letters, because strings of length $2h$ compare first by their first halves, then by their second halves. Once $h \ge n$, the order is by the whole string. The `$` occurs once and is the smallest, so comparing shifts of `s$` agrees with comparing suffixes of $s$.

## Complexity
$\lceil \log_2 (n+1) \rceil$ rounds, each $O(n)$ with counting sort: $O(n \log n)$ time, $O(n)$ memory. (Sorting the pairs with a comparison sort gives $O(n \log^2 n)$, which also passes here.)

## Pitfalls
- The counting array must have room for the alphabet (256) and for $n$ classes.
- Without `$` the cyclic order differs from the suffix order (`ab` vs `abab…`).
- Stop early once every class is distinct; it saves rounds on random text.
