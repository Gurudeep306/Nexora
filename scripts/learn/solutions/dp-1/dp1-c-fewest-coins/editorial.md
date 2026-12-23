## Intuition
Paying the largest coin first fails for coins like 1, 3, 4: for 6 it pays 4 + 1 + 1, but 3 + 3 is shorter. Instead look at the last coin. If it is c, the rest pays a − c, and that rest should use the fewest coins too.

## Approach
`best[0] = 0`, all others infinity. For a = 1 … x: `best[a] = min over coins c ≤ a of best[a − c] + 1`. Print `best[x]`, or −1 if it stayed infinity.

Coins 1 3 4: best = 0 1 2 1 1 2 2. Answer for 6 is 2.

## Why it works
Remove one coin c from a shortest payment of a: the rest pays a − c and must be shortest, otherwise the whole payment could be shortened. So the minimum over the last coin is exact, and smaller amounts are filled first. Coins are unlimited because best[a − c] may itself already contain c.

## Complexity
$O(x \cdot k)$ time, $O(x)$ memory.

## Pitfalls
- Never add 1 to "infinity" in a fixed-width type without a check (or use a large but safe value).
- x = 0 needs 0 coins.
