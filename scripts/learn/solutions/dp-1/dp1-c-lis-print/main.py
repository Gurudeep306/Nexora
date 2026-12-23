import sys

v = list(map(int, sys.stdin.buffer.read().split()))
n, a = v[0], v[1:]
frm = [1] * n                          # longest run starting at i
for i in range(n - 1, -1, -1):
    ai, b = a[i], 0
    for j in range(i + 1, n):
        if a[j] > ai and frm[j] > b:
            b = frm[j]
    frm[i] = b + 1
L = max(frm)
out, prev = [], -1
for need in range(L, 0, -1):           # smallest value that can still finish
    pick = -1
    for j in range(prev + 1, n):
        if frm[j] == need and (prev < 0 or a[j] > a[prev]) and (pick < 0 or a[j] < a[pick]):
            pick = j
    out.append(a[pick])
    prev = pick
print(L)
print(' '.join(map(str, out)))
