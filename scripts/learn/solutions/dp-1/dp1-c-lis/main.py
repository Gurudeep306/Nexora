import sys

v = list(map(int, sys.stdin.buffer.read().split()))
n, a = v[0], v[1:]
length = [1] * n                       # longest run ending exactly at i
for i in range(n):
    ai = a[i]
    best = 0
    for j in range(i):
        if a[j] < ai and length[j] > best:
            best = length[j]
    length[i] = best + 1
print(max(length))
