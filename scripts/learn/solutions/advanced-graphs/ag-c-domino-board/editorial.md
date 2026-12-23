## Intuition
Colour the board like a chessboard. A domino always covers one black and one white square, so placing dominoes is pairing black squares with neighbouring white squares: a two-sided matching.

## Approach
Number squares r · m + c. For every fine black square ((r + c) even), add a pair to each fine neighbour. Run Kuhn's algorithm with black squares on the left and print the matching size.

## Why it works
Each placement is a set of black–white neighbour pairs with no square used twice, which is exactly a matching, and each matching is a placement. So the largest placement is the maximum matching.

## Complexity
$O(V \cdot E)$ with V ≤ 900 squares and E ≤ 4V pairs: tiny.

## Pitfalls
- Without the colouring the neighbour graph is not two-sided for Kuhn's left/right roles; colour first.
- Filling greedily row by row can leave squares that a better choice would pair.
