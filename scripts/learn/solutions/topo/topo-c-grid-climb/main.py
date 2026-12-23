import sys

data = sys.stdin.buffer.read().split()
r, c = int(data[0]), int(data[1])
a = [int(x) for x in data[2:2 + r * c]]
best = [1] * (r * c)  # most cells on a climb that starts here
for i in sorted(range(r * c), key=a.__getitem__, reverse=True):  # larger cells first
    y, x = divmod(i, c)
    b = 1
    if y > 0 and a[i - c] > a[i] and best[i - c] + 1 > b:
        b = best[i - c] + 1
    if y < r - 1 and a[i + c] > a[i] and best[i + c] + 1 > b:
        b = best[i + c] + 1
    if x > 0 and a[i - 1] > a[i] and best[i - 1] + 1 > b:
        b = best[i - 1] + 1
    if x < c - 1 and a[i + 1] > a[i] and best[i + 1] + 1 > b:
        b = best[i + 1] + 1
    best[i] = b
print(max(best))
