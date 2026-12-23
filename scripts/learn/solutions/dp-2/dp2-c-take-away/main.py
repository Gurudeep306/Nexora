import sys

v = list(map(int, sys.stdin.buffer.read().split()))
m = v[0]
moves = v[1:1 + m]
q = v[1 + m]
qs = v[2 + m:2 + m + q]
N = max(qs)
win = [False] * (N + 1)                     # win[0] = False: no move
for x in range(1, N + 1):
    for s in moves:
        if s <= x and not win[x - s]:       # leave the opponent a loss
            win[x] = True
            break
print('\n'.join('First' if win[x] else 'Second' for x in qs))
