## Intuition
If c is a shuffle of a and b, its first i + j letters are a shuffle of `a[1..i]` and `b[1..j]` for some i and j. The last of those letters came either from a or from b. So "can the first i of a and the first j of b make the first i + j of c?" depends only on two smaller questions.

## Approach
If `|a| + |b| ≠ |c|`, print NO. Otherwise `can[0][0] = T` and
`can[i][j] = (i > 0 and can[i − 1][j] and a[i] = c[i + j]) or (j > 0 and can[i][j − 1] and b[j] = c[i + j])`.
One row over j is enough: fill j left to right inside each i.

## Why it works
Any shuffle takes its last letter from a or from b; removing that letter leaves a shuffle of shorter prefixes. Conversely, appending a matching letter to a valid shorter shuffle gives a valid longer one. The two cases cover every shuffle.

## Complexity
$O(|a| \cdot |b|)$ time, $O(|b|)$ memory.

## Pitfalls
- Greedily taking from a whenever its next letter fits fails on a = "ab", b = "ac", c = "acab": it needs a look-ahead.
- Check the total length first.
