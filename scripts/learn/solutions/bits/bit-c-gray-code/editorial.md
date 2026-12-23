## Intuition
Going from i to i + 1 in binary can flip many bits (0111 → 1000). XORing i with i &gt;&gt; 1 turns every run of flips into a single change, so consecutive codes differ in exactly one bit.

## Approach
For i from 0 to 2^n − 1, print i XOR (i &gt;&gt; 1) as n binary digits.

## Why it works
When i becomes i + 1, a block of trailing 1s and the 0 above them flip. In i XOR (i &gt;&gt; 1), each bit is the XOR of two neighbouring bits of i; inside the flipped block both neighbours flip, so those bits stay. Only the bit at the top of the block changes.

## Complexity
$O(n \cdot 2^n)$ to print.
