import sys

a, b = sys.stdin.read().split()
m = len(b)
w = lambda c: ord(c) - 96
prev = [0] * (m + 1)
for ca in a:
    cur = [0] * (m + 1)
    wa = w(ca)
    for j in range(1, m + 1):
        if ca == b[j - 1]:
            cur[j] = prev[j - 1] + wa          # keep it
        else:
            x, y = prev[j], cur[j - 1]
            cur[j] = x if x > y else y
    prev = cur
print(sum(map(w, a)) + sum(map(w, b)) - 2 * prev[m])
