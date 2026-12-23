## Intuition
Pieces of the drawing that share no dot are drawn separately. Inside one piece, every odd dot must be the end of some stroke, and a stroke has two ends: a piece with k odd dots needs k / 2 strokes, and a piece with none still needs one.

## Approach
Join the ends of every line in a union-find and count degrees. For every group that has lines, count its odd dots k and add max(1, k / 2).

## Why it works
k / 2 strokes are needed because each odd dot ends a stroke. They are enough: join the odd dots in pairs with k / 2 − 1 imaginary lines, leaving two odd dots; the piece then has one Euler path, and cutting it at the imaginary lines gives k / 2 strokes.

## Complexity
$O(n + m\,\alpha(n))$ time, $O(n)$ memory.

## Pitfalls
- A piece with only even dots still needs a stroke.
- Dots without lines form no piece.
