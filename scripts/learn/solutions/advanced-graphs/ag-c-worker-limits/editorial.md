## Intuition
This is a matching where workers can take more than one partner. Flow handles that directly: the source gives worker i up to c_i units, every pair is an arc of capacity 1, and each job sends at most 1 unit to the sink.

## Approach
Nodes: source, W workers, J jobs, sink. Arcs: source → worker i with capacity c_i; worker a → job b with capacity 1 for each pair; job → sink with capacity 1. Print the max flow.

## Why it works
An integral flow assigns each job (one unit into the sink) to one worker (the arc it came through), and worker i receives at most c_i units, so takes at most c_i jobs. Every valid assignment is such a flow. Max flow is integral when all capacities are integers, so the maximum is reached by an assignment.

## Complexity
$O(V^2 E)$ worst case with V ≈ 400 and E ≈ 4400: instant.

## Pitfalls
- A worker with c_i = 0 takes nothing: the arc from the source has capacity 0.
- Plain Kuhn matching ignores the limits; copying each worker c_i times works but is slower.
