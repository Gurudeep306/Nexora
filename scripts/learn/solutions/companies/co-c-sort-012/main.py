import sys

v = sys.stdin.buffer.read().split()
n = int(v[0])
cnt = [0, 0, 0]
for x in v[1:1 + n]:
    cnt[int(x)] += 1
print(' '.join(['0'] * cnt[0] + ['1'] * cnt[1] + ['2'] * cnt[2]))   # cnt[v] copies of v
