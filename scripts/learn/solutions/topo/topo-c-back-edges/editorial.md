## Intuition
Colour nodes as DFS runs: white (not seen), grey (entered, not finished: on the current path), black (finished). An arrow into a grey node goes back up the current path, so it closes a cycle. These are the **back arrows**.

## Approach
Run the iterative DFS with roots 1, 2, … and sorted neighbours. When a node is entered, colour it grey; when it finishes, black. For every arrow examined, if its end is grey, add one to the count. Arrows to white nodes are followed; arrows to black nodes are ignored.

## Why it works
A grey node is an ancestor of the current node in the DFS tree, so an arrow to it plus the tree path forms a cycle. Conversely, if the graph has a cycle, the first node of the cycle that DFS enters stays grey until everything it reaches is finished, including its predecessor on the cycle, whose arrow back to it is then seen as a back arrow. So the count is above 0 exactly when there is a cycle. The count itself depends on the DFS order, which is why the order is fixed.

## Complexity
$O(n + m \log m)$ with sorting.

## Pitfalls
- Treating an arrow to a black node as a cycle: in a directed graph that is a forward or cross arrow, not a cycle.
- Using a single "visited" flag: it can't tell grey from black.
- Recursion depth on long chains.
