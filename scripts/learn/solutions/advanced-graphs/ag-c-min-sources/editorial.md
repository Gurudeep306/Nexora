## Intuition
Inside a strongly connected component, telling one student reaches everyone in it. So think in components: a component with a "tells" link coming in from another component gets the rumour from upstream, and a component with none must be told directly.

## Approach
Label components with Tarjan. For every link u → v with comp[u] ≠ comp[v], mark hasIn[comp[v]]. The answer is the number of components that are not marked.

## Why it works
The components form a DAG. Every component with an incoming link can be traced back along incoming links to a source component, which reaches it. A source component can be reached from nowhere else, so it needs its own starter; one starter per source is therefore both necessary and enough.

## Complexity
$O(n + m)$ time and memory.

## Pitfalls
- Counting students with no incoming link: a whole loop of students may have no link from outside.
- Links inside a component do not count.
