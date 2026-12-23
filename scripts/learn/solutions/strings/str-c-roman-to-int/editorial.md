## Intuition
Add every symbol's value, except that a symbol smaller than the one right after it is subtracted (the I in IV, the X in XC).

## Approach
For each position `i`: if `value(s[i]) < value(s[i+1])`, subtract `value(s[i])`; otherwise add it.

Example `MCMXCIV`: +1000 −100 +1000 −10 +100 −1 +5 = 1994.

## Why it works
In a valid numeral, symbols appear in non-increasing order except for the six subtractive pairs, where the smaller symbol comes first. The rule "smaller than its right neighbour" picks out exactly those first symbols.

## Complexity
Time $O(n)$, space $O(1)$.

## Pitfalls
- Comparing with the *previous* symbol instead needs a correction step (subtract twice); comparing with the next one is simpler.
