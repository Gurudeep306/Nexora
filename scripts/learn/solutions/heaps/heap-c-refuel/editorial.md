## Intuition
You do not have to decide at a station whether to stop there. Drive as far as the fuel allows and remember every station you passed. When you are about to run dry, pretend you had stopped at the passed station with the **most** fuel: one stop, the biggest gain. A max-heap of passed stations' fuel makes that choice.

## Approach
1. Treat the target as a final station with 0 fuel.
2. For each station in order: while the fuel is less than its position and the heap is not empty, pop the largest fuel, add it, and count a stop. If the fuel is still short, print −1. Otherwise push the station's fuel.
3. Print the number of stops.

For target 100, start 10, stations (10,60) (20,30) (30,30) (60,40): reach 10, pass it; to reach 20 you need more, take 60 (fuel 70); reach 60; to reach 100 take 40 (fuel 110). 2 stops.

## Why it works
Exchange argument: among all ways to reach the current point with s stops, the greedy has the most fuel, because it took the s largest fuels among the stations passed (and any valid plan uses only passed stations). With the most fuel, it reaches at least as far as any plan with the same number of stops, so it never needs more stops than the optimum.

## Complexity
O(n log n). O(n) memory.

## Pitfalls
- Total fuel can reach 2·10¹⁴: 64-bit.
- Arriving with exactly 0 fuel is fine: compare fuel < position, not ≤.
- Remember to check the target itself, not only the stations.
