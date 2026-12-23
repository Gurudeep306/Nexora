## Intuition
After the first person leaves, m − 1 people remain, and counting restarts just after them: it is the same game, shifted by k places. So the survivor’s position among m people (counting from 0) is J(m) = (J(m − 1) + k) mod m, with J(1) = 0.

## Approach
The recursion would be n = 10⁶ calls deep and overflow the stack. Each call only needs the answer of the one below it, so compute upwards instead: j = 0; for m = 2 … n, j = (j + k) mod m. Print j + 1.

## Why it works
The loop computes J(1), J(2), …, J(n) in the order the recursion would return them. A recursion whose call is followed only by a little arithmetic can always be run bottom-up like this.

## Complexity
Time $O(n)$, memory $O(1)$, and no deep stack.

## Pitfalls
- j + k can reach about 10⁹ + 10⁶, close to the 32-bit limit: use 64-bit integers.
- Positions in the recurrence start at 0; add 1 when printing.
