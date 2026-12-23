## Intuition
Walk through the days. On each day, among the events you could attend today, attend the one that **ends soonest**: the others can still wait, this one may not.

## Approach
Sort events by start. Keep a min-heap of end days of events that have started. Loop:
1. If the heap is empty, jump the day to the next event's start (days can be up to 10⁹, so never step one day at a time through empty stretches).
2. Push every event starting on or before the day.
3. Pop events that already ended (end < day).
4. If the heap is not empty, attend the top event (count it) and move to the next day.

## Why it works
Exchange: suppose an optimal plan attends some event f today, while event e with the earliest end is available. If e is attended later on day d′, swap the two days: f's window includes today and d′ (f started by today, and ends no earlier than e ≥ d′). If e is never attended, replace f by e today. Either way the count is unchanged, so attending the soonest-ending event is safe.

## Complexity
Each event is pushed and popped once: $O(n \log n)$.

## Pitfalls
- Remove expired events before choosing.
- Do not loop over every day up to 10⁹; jump when nothing is available.
