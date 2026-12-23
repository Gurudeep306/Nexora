## Intuition
Two teams means every player gets a colour, 0 or 1, and rivals get different colours. A rivalry says "these two colours differ": a parity constraint. It is the same tool as "Odd or even?", with every edge saying *different*.

## Approach
Keep a union-find where `x[v]` is v's colour relative to its parent (relative to the root after `find`). For a rivalry u–v: if they are in one group and `x[u] = x[v]`, a split is impossible from now on; print 0 for this and every later rivalry. If they are in different groups, join the roots with `x[ru] = x[u] xor x[v] xor 1`. Otherwise print 1.

## Why it works
Inside a group the colours are fixed relative to the root, so two members are forced to the same or different teams. A rivalry between two members forced onto the same team is an odd cycle, and a graph with an odd cycle cannot be split into two teams; adding edges never removes it. Joining two groups leaves one free choice (flip one group or not), and we pick the one the rivalry needs.

## Complexity
$O((n + m)\,\alpha(n))$ time, $O(n)$ memory.

## Pitfalls
- Once the answer is 0 it stays 0: don't let later rivalries flip it back.
- A repeated rivalry u–v is fine; only an odd cycle breaks the split.
