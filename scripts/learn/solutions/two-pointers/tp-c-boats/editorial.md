## Intuition
The heaviest person needs a boat no matter what. The best partner for them, if any fits, is the lightest person: anyone who fits with the heaviest also fits with someone heavier, so the lightest is the least "useful" elsewhere.

## Approach
Sort the weights. lo = 0, hi = n − 1, boats = 0. While lo ≤ hi: if a[lo] + a[hi] ≤ L, the lightest joins (lo += 1). The heaviest always leaves (hi −= 1). boats += 1.

For 3 5 3 4 with L = 5: sorted 3 3 4 5. 5 goes alone, 4 goes alone (3 + 4 > 5), and since 3 + 3 > 5 each 3 goes alone too: 4 boats.

## Why it works
Exchange argument: in any optimal plan, if the heaviest person h could share with the lightest l but shares with someone else (or rides alone), swapping l into h's boat keeps every boat within the limit (l is the lightest) and does not add boats. So pairing h with l when possible is never worse, and the rest is the same problem on fewer people.

## Complexity
O(n log n) for the sort, O(n) for the walk.

## Pitfalls
- The loop runs while lo ≤ hi: when lo = hi the last person still needs a boat.
- Sums reach 2·10⁹: 64-bit in C++, Java and C.
