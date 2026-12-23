import sys

v = sys.stdin.buffer.read().split()
n = int(v[0])
cur = best = 0                     # cur = run of 1s ending here
for x in v[1:1 + n]:
    cur = cur + 1 if x == b'1' else 0
    best = max(best, cur)          # update every step, not only at a 0
print(best)
