## Intuition
Two neighbouring words in a sorted list tell you one fact: at the first place they differ, the upper word's letter comes before the lower word's letter. Those facts are arrows between letters, and an alphabet that sorts the list is a topological order of them.

## Approach
Collect the letters that appear. For each pair of neighbouring words, find the first position where they differ and add the arrow `a[i] → b[i]`. If there is no such position and the upper word is longer (like `abc` before `ab`), the list can't be sorted: IMPOSSIBLE. Then run Kahn's algorithm with a min-heap over letters, so the smallest letter in English order goes first whenever several are free. If not every letter comes out, there is a cycle: IMPOSSIBLE.

## Why it works
A list is sorted exactly when each neighbouring pair is in order, and a pair is in order exactly when the prefix rule holds and its first differing letters are in order. So the arrows capture every condition and nothing more. Letters after the first difference tell us nothing. The min-heap gives the smallest valid order by the same argument as "Smallest course order".

## Complexity
$O(L + \sigma \log \sigma)$ where L is the total length and σ ≤ 26 letters.

## Pitfalls
- Comparing every pair of words: only neighbours are needed, and it is $O(k^2)$.
- Adding arrows for every differing position, not just the first.
- Missing the prefix case `abc` before `ab`.
- Forgetting letters that appear but get no arrows: they still belong in the answer.
