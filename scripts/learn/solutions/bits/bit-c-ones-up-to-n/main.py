import sys

data = list(map(int, sys.stdin.read().split()))
out = []
for n in data[1:1 + data[0]]:
    m, total, b = n + 1, 0, 0
    while (1 << b) <= n:
        half = 1 << b
        cycle = half << 1
        total += (m // cycle) * half + max(0, m % cycle - half)   # full blocks + the partial one
        b += 1
    out.append(str(total))
print('\n'.join(out))
