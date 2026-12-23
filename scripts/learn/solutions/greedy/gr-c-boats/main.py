import sys

v = list(map(int, sys.stdin.buffer.read().split()))
n, L = v[0], v[1]
w = sorted(v[2:2 + n])
i, j, boats = 0, n - 1, 0
while i <= j:
    if w[i] + w[j] <= L:
        i += 1              # the lightest rides along
    j -= 1                  # the heaviest always leaves now
    boats += 1
print(boats)
