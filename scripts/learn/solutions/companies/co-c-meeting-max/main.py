import sys

v = list(map(int, sys.stdin.buffer.read().split()))
n = v[0]
m = sorted(zip(v[2:2 * n + 1:2], v[1:2 * n + 1:2]))   # (end, start): earliest end first
end, cnt = -1, 0
for e, s in m:
    if s >= end:                   # fits after the last chosen meeting
        cnt += 1
        end = e
print(cnt)
