import sys

v = list(map(int, sys.stdin.buffer.read().split()))
n, cap = v[0], v[1]
boxes = sorted(((v[3 + 2 * i], v[2 + 2 * i]) for i in range(n)), reverse=True)   # (units, count)
total = 0
for units, count in boxes:
    if cap == 0:
        break
    take = min(count, cap)
    total += take * units
    cap -= take
print(total)
