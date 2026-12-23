## Intuition
Equalities chain: if x₁ = x₂ and x₂ = x₃, then x₁ = x₃. So the equalities split the variables into groups that must all share one value. An inequality can fail only by naming two variables of the same group.

## Approach
First pass: union a and b for every `a == b`. Second pass: for every `a != b`, if `find(a) == find(b)` print NO. If none clashes, print YES.

## Why it works
If no inequality falls inside a group, give each group its own distinct number: every equality holds (same group) and every inequality holds (different groups). If some inequality falls inside a group, the equalities force those two variables equal, so no assignment works. Doing the equalities first matters: an inequality checked early could miss an equality that arrives later.

## Complexity
$O((n + m)\,\alpha(n))$ time, $O(n + m)$ memory.

## Pitfalls
- Checking inequalities while reading, before all equalities are known.
- `a != a` is always false: it must print NO.
