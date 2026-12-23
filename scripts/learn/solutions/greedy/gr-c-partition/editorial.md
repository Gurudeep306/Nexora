## Intuition
A piece that contains a letter must reach that letter's last appearance. So while scanning, keep the farthest last appearance of any letter seen in the current piece. When the scan reaches that point, nothing inside needs to go further: cut here.

## Approach
Record `last[c]` for every letter. Scan with `start` and `end`: `end = max(end, last[s[i]])`; if `i == end`, the piece `start … i` is closed, save its length and set `start = i + 1`. Print the count and the lengths.

Example `abca`: a's last is 3, so the first piece runs to 3: one piece of length 4.

## Why it works
Each cut is forced to be no earlier (every letter inside must finish inside) and the greedy cuts at the earliest point allowed. Cutting as early as possible leaves the most string for later pieces, and a later cut never splits into more pieces, so the count is maximal (stays-ahead argument).

## Complexity
$O(n)$ time, $O(1)$ extra space for 26 letters.

## Pitfalls
- Use the last appearance, not the count of a letter.
- Print the count on its own line first.
