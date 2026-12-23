## Intuition
Against the rival's weakest card, play your weakest card that still wins. A card too weak to beat their weakest card beats nothing, so it should be thrown away on some round you lose anyway.

## Approach
Sort both hands. Walk your cards from smallest with a pointer `i` on the rival's sorted cards: if your card beats `b[i]`, count a win and move `i`; otherwise this card is a loser (sacrifice it). Only the number of wins is asked, so the actual order does not matter.

## Why it works
Exchange: in an optimal matching, if the rival's weakest card b₀ is beaten, beat it with the weakest winner instead and give that winner's old opponent the card that used to beat b₀ (it is at least as strong, so it still wins). A card that cannot beat b₀ can win nothing. Repeating on the rest gives the greedy count.

## Complexity
$O(n \log n)$.

## Pitfalls
- A tie is not a win: use strict `>`.
