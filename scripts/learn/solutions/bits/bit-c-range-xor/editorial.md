## Intuition
Prefix sums answer range sums because subtraction undoes addition. XOR undoes itself, so prefix XORs answer range XORs the same way.

## Approach
p[0] = 0 and p[i] = p[i − 1] XOR a[i]. The XOR of a[l..r] is p[r] XOR p[l − 1]: the shared part a[1..l − 1] appears in both and cancels.

## Complexity
$O(n + q)$ time, $O(n)$ memory.
