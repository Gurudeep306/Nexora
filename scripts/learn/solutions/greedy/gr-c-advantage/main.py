import sys

v = list(map(int, sys.stdin.buffer.read().split()))
n = v[0]
a = sorted(v[1:1 + n])
b = sorted(v[1 + n:1 + 2 * n])
i = wins = 0
for x in a:
    if x > b[i]:          # weakest card that still wins
        wins += 1
        i += 1
print(wins)
