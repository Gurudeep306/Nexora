## Intuition
To test greedy we need the true best for each amount, which the coin DP gives, and greedy's own count. The question is how far to look. A theorem by Kozen and Zaks answers it: if greedy ever fails, it already fails below c_k + c_{k−1}, the sum of the two largest coins. So a finite check is enough.

## Approach
If k = 1 (only the coin 1), print −1. Let B = c_k + c_{k−1}. Fill `best[0 … B]` with the fewest-coins DP. For x = 1 … B, count greedy's coins (largest coin first, using division) and compare with best[x]. Print the first x where greedy uses more, or −1.

Example {1, 3, 4}: B = 7; best[6] = 2 but greedy pays 4 + 1 + 1 = 3. Answer 6.

## Why it works
Kozen and Zaks (1994) proved that the smallest counterexample, if one exists, lies in c₃ + 1 < x < c_k + c_{k−1}. Checking every amount up to B therefore finds it, and checking in increasing order gives the smallest one. The DP is exact for each amount (see "Fewest coins, any coin set").

## Complexity
$O(B \cdot k)$ time, with B ≤ 2·10⁴ and k ≤ 100: about 2·10⁶ steps.

## Pitfalls
- With one coin there is no second-largest coin: greedy is trivially optimal.
- Greedy's count uses division (x / c), not repeated subtraction.
