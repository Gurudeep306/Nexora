## Intuition
Run Kahn's algorithm and watch the set of free nodes. If at some moment two or more nodes are free at once, either can go next, so there are at least two orders. If there is always exactly one free node, every step is forced and the order is unique.

## Approach
Count in-degrees and collect the free nodes. While some are free: if more than one is free, remember "many". Take one, lower its neighbours' in-degrees and add the ones that reach 0. At the end, if fewer than n nodes were taken there is a cycle: IMPOSSIBLE. Otherwise print MANY if we ever saw two free nodes, else UNIQUE.

## Why it works
If two nodes a and b are free together, neither must come before the other at that point, so we can take a then b, or b then a, and finish either way: two different orders. If the free set always has one node, any valid order has to choose that node at that step, so all valid orders agree. An equivalent check: the order is unique exactly when every pair of neighbours in the Kahn order is joined by an arrow (the order is a Hamiltonian path).

## Complexity
$O(n + m)$ time and memory.

## Pitfalls
- Deciding on MANY and stopping early: a cycle later still makes the answer IMPOSSIBLE.
- Checking only the start ("one source") and not every step.
