## Intuition
The longest palindrome has some centre. Expanding from every centre finds, for each one, the longest palindrome around it. Keep the longest overall.

## Approach
For each of the 2n − 1 centres (letters and gaps), expand while the ends match. The palindrome found is `s[l + 1 .. r − 1]`. Replace the best only when the new one is **strictly** longer.

"babad": centre at the first a gives "bab", centre at the second a gives "aba"; the first found wins.

## Why it works
Every palindrome is found from its own centre, so the longest one is seen. Centres are tried left to right; for a fixed length, a later centre means a later start, so keeping the first one found gives the leftmost answer.

## Complexity
$O(n^2)$ time, $O(1)$ memory. (Manacher's algorithm does it in $O(n)$.)

## Pitfalls
- Use a strict `>` so that ties keep the leftmost.
- Single letters are palindromes: the answer is never empty.
