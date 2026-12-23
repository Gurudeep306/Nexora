import sys

v = list(map(int, sys.stdin.buffer.read().split()))
n, k = v[0], v[1]
a = sorted(v[2:2 + n])
for i in range(n):
    if k == 0 or a[i] >= 0:
        break
    a[i] = -a[i]           # most negative first
    k -= 1
total = sum(a)
if k % 2:
    total -= 2 * min(a)    # one flip must stay
print(total)
