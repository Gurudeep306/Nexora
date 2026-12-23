import sys


def f(n):                              # 0 ^ 1 ^ ... ^ n, period 4
    return [n, 1, n + 1, 0][n % 4]


data = sys.stdin.read().split()
t = int(data[0])
out = []
for i in range(t):
    l, r = int(data[1 + 2 * i]), int(data[2 + 2 * i])
    out.append(str(f(r) ^ f(l - 1)))   # the part below l cancels
print('\n'.join(out))
