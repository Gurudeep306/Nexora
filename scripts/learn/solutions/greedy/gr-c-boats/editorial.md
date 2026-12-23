## Intuition
The heaviest person needs a boat no matter what. The best partner for them, if any, is the lightest person: if even the lightest cannot share, nobody can.

## Approach
Sort weights. Two pointers: `i` at the lightest, `j` at the heaviest. Each step launches one boat with person j, and also person i if `w[i] + w[j] ≤ L`. Move the pointers and count boats.

## Why it works
Exchange: in an optimal plan, if the heaviest person j rides with someone k (or alone) while the lightest i could fit with j, swap i and k: j's boat stays within L since w[i] ≤ w[k], and k's new boat holds k in i's old place, also within L (w[k] ≤ w[j]). So some optimal plan pairs j with i when possible, and alone otherwise.

## Complexity
$O(n \log n)$.

## Pitfalls
- `w[i] + w[j]` can reach 2·10⁹, beyond 32-bit int.
- When `i == j` one person is left: it is still one boat.
