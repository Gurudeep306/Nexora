import sys

a, b = sys.stdin.read().split()
m = len(b)
best = 0
prev = [0] * (m + 1)
for ca in a:
    cur = [0] * (m + 1)
    for j in range(1, m + 1):
        if ca == b[j - 1]:
            v = prev[j - 1] + 1            # extend the run
            cur[j] = v
            if v > best:
                best = v
    prev = cur
print(best)
