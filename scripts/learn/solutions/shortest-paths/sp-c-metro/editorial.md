## Intuition
Riding is free and boarding costs a ticket, so the state must remember which line you are on: (station, line). Moving along a track of your line costs 0. To change lines, step off to the station itself, then board another line for 1. Give every station a "platform" node: (station, line) → platform costs 0 (get off), platform → (station, line) costs 1 (buy a ticket). Now it is 0-1 BFS from platform 1 to platform n.

## Approach
1. List every pair (station, line) that some track touches, and give each a number. There are at most 2m.
2. Arrows: for each track u–v on line c, (u, c) ↔ (v, c) at cost 0; for each pair (s, c), (s, c) → platform s at cost 0 and platform s → (s, c) at cost 1.
3. 0-1 BFS from platform 1. Print the distance of platform n (or -1).

## Why it works
A journey is a sequence of rides, each on one line; it pays once per ride. In the new graph that is: board (1), ride along free arrows, get off (0), board the next line (1)… so the cost equals the number of rides. Different tracks of the same colour that don't touch stay separate, because riding follows real tracks only.

## Complexity
$O(n + m \log m)$ for the numbering (sorting the pairs), then $O(n + m)$ for 0-1 BFS.

## Pitfalls
- A node per station only: you lose which line you are on, and changing lines looks free.
- Joining every pair of lines at a station directly: up to (lines at a station)² arrows. The platform node avoids that.
- n = 1 needs 0 tickets.
