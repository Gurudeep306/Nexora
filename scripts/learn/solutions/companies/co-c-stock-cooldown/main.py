import sys

v = list(map(int, sys.stdin.buffer.read().split()))
hold, sold, rest = -10**18, 0, 0
for x in v[1:1 + v[0]]:
    # keep or buy from rest / sell today / stay out or finish the cooldown, all from yesterday
    hold, sold, rest = max(hold, rest - x), hold + x, max(rest, sold)
print(max(sold, rest))
