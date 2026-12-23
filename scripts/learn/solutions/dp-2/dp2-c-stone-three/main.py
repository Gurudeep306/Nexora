import sys

v = list(map(int, sys.stdin.buffer.read().split()))
n, a = v[0], v[1:1 + v[0]]
best = [0] * (n + 1)                           # best[n] = 0: nothing left
for i in range(n - 1, -1, -1):
    take, b = 0, None
    for k in range(1, 4):
        if i + k > n:
            break
        take += a[i + k - 1]
        c = take - best[i + k]                 # the opponent moves next
        if b is None or c > b:
            b = c
    best[i] = b
print('First' if best[0] > 0 else 'Second' if best[0] < 0 else 'Tie')
