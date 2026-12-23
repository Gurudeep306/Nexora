import sys

v = list(map(int, sys.stdin.buffer.read().split()))
n = v[0]
iv = sorted((v[2 + 2 * i], v[1 + 2 * i]) for i in range(n))   # (end, start): earliest end first
count, last = 0, float('-inf')
for e, s in iv:
    if s > last:
        count += 1
        last = e
print(count)
