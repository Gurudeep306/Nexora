import sys

v = list(map(int, sys.stdin.buffer.read().split()))
n = v[0]
cnt = [0] * (n + 1)
for x in v[1:1 + n]:
    cnt[x] += 1
rep = next(x for x in range(1, n + 1) if cnt[x] == 2)    # seen twice
miss = next(x for x in range(1, n + 1) if cnt[x] == 0)   # never seen
print(rep, miss)
