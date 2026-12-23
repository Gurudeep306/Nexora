## Intuition
Count paintings of u's subtree split by u's colour. A white u lets each child be either colour; a black u forces every child to be white. Children's subtrees are independent once u's colour is fixed, so their counts multiply.

## Approach
- `white[u]` = paintings of u's subtree with u white; `black[u]` = with u black. Start both at 1.
- Children first: `white[p] *= white[u] + black[u]` and `black[p] *= white[u]`, all modulo 10⁹ + 7.
- Answer: `white[1] + black[1]`.

For the path 1–2–3: the paintings are WWW, BWW, WBW, WWB, BWB: 5.

## Why it works
The rule only involves an edge's two ends. Given u's colour, each child's subtree can be painted in any of its allowed ways independently, and the counts multiply (product rule). Splitting by u's colour makes the cases disjoint, so they add.

## Complexity
$O(n)$ time and memory.

## Pitfalls
- Reduce modulo after every multiplication; in JavaScript the product of two numbers near 10⁹ passes 2⁵³, so multiply in parts or with BigInt.
- A path of 60 nodes already has a Fibonacci-sized count; the modulo is needed early.
