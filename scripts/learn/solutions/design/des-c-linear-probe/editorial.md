## Intuition
Open addressing keeps every number in the table itself, one per slot. A number tries its home slot `x mod m`; if another number sits there, it walks to the next slot, and the next, wrapping round, until it finds a free one. A search walks the same path, so it stops at the number or at the first empty slot.

## Approach
For each operation start at `i = x mod m`, `probes = 1`, and step `i = (i + 1) mod m` while the slot holds a different number.
- `insert x`: if the walk stopped on x, nothing changes; otherwise it stopped on an empty slot, store x there. Print the probes.
- `find x`: print `found` or `missing` with the probes.

## Why it works
When x was inserted, every slot from its home to its own slot was full, and nothing is ever deleted, so they are still full. A search for x therefore passes only full slots until it reaches x. If it meets an empty slot first, x cannot be further on: it is missing.

## Complexity
Each operation is $O(\text{run length})$. With load factor α < 1, an average search costs about $\frac{1}{2}(1 + \frac{1}{1-\alpha})$ probes when x is present; as the table fills, runs of full slots (clusters) grow and so do probes.

## Pitfalls
- Wrap round from slot m − 1 to slot 0.
- Count the slot where the walk stops, too.
- Deleting would break other numbers' paths; real tables mark deleted slots as "tombstones" instead.
