## Intuition
Simulating the line costs one step per ticket, up to 2·10¹⁴ steps. Count instead. Person k buys their last ticket in round `t[k]`. Up to that moment, how many tickets did each other person buy?
- Someone before k (or k itself) gets a turn in every round up to round `t[k]`: they buy `min(t[i], t[k])`.
- Someone after k has their turn after k in each round, so only rounds before the last one count: `min(t[i], t[k] − 1)`.

## Approach
Sum `min(t[i], t[k])` for i ≤ k and `min(t[i], t[k] − 1)` for i > k. Each ticket takes one second, so the sum is the answer.

## Why it works
People who leave never change the order of the others, so the line goes round in rounds in the original order. Person i buys at most one ticket per round and stops after t[i] tickets. The simulation ends the moment person k buys ticket number t[k], in the middle of round t[k], after everyone in front of k in that round.

## Complexity
$O(n)$ time and $O(1)$ extra memory.

## Pitfalls
- The answer can reach 2·10¹⁴: use 64-bit integers.
- Simulating with a queue is the natural first idea and correct, but far too slow for large ticket counts. It is the brute force to test against.
