## Intuition
Reversing every arrow does not need a new algorithm, just a different list to write into. An arrow u → v becomes v → u, so in the reversed graph u is a neighbour of v. Write u into v's list.

## Approach
Make n empty lists `rev`. For each arrow `u v`, append u to `rev[v]`. Sort each list and print its length and items.

## Why it works
After the pass, `rev[v]` holds exactly the tails of arrows whose head is v, which is "who points to v" in the original and "where v points" in the reversed graph. Its length is the in-degree of v in the original.

## Complexity
$O(n + m \log m)$ time with sorting, $O(n + m)$ memory.

## Pitfalls
- Appending v to `rev[u]`: that rebuilds the original graph, not the reversed one.
- Reversed graphs come back later: Kosaraju's algorithm for strongly connected components runs DFS on the graph and then on its reverse, and "which nodes can reach t" is "which nodes t reaches" in the reverse.
