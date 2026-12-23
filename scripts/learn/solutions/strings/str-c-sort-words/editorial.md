## Intuition
Sort with a *comparator* that looks at length first and only breaks ties with dictionary order.

## Approach
Sort the words with the rule: `a` before `b` if `len(a) < len(b)`, or the lengths are equal and `a < b` lexicographically. In Python use the key `(len(w), w)`.

## Why it works
The comparator defines a total order (it compares pairs (length, word) lexicographically), so any correct sort puts the words in exactly that order.

## Complexity
Time $O(n \log n)$ comparisons, each $O(L)$ at worst; space $O(n)$.

## Pitfalls
- A comparator must be consistent: return "equal" for equal words, or some sorts misbehave (Java throws "Comparison method violates its general contract").
