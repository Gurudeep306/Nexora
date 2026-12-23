import sys

a, b = sys.stdin.read().split()[:2]
prev = [0] * (len(b) + 1)
for ch in a:
    cur = [0]
    for j, d in enumerate(b):
        if ch == d:
            cur.append(prev[j] + 1)            # the two last letters match
        else:
            x, y = prev[j + 1], cur[j]         # drop one of them
            cur.append(x if x > y else y)
    prev = cur
print(prev[-1])
