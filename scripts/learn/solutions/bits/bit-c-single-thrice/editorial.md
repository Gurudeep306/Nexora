## Intuition
XOR cancels pairs, but three copies XOR to the number itself, so it does not help. Look at one bit position instead: the three copies of each tripled number add 0 or 3 ones there. Only the single number can make the count not a multiple of 3.

## Approach
For each bit b from 0 to 30, count how many numbers have bit b set. If the count mod 3 is 1, the single number has bit b set. Build the answer from those bits.

## Complexity
Time $O(31 \cdot n)$, memory $O(1)$ besides the input.

## Pitfalls
- There is a slicker two-variable state machine (`ones`, `twos`), but the counting idea is easier to get right and generalises to “every number k times”.
