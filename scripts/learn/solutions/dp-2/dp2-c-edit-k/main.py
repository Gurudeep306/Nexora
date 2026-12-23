import sys

ks, a, b = sys.stdin.read().split()
k = int(ks)
n, m = len(a), len(b)
if abs(n - m) > k:
    print(-1)
else:
    BIG = k + 1
    prev = [BIG] * (m + 1)
    for j in range(min(m, k) + 1):
        prev[j] = j
    cur = [BIG] * (m + 1)
    for i in range(1, n + 1):
        lo, hi = max(0, i - k), min(m, i + k)
        ca = a[i - 1]
        top = i - 1 + k                         # last column of the previous band
        for j in range(lo, hi + 1):
            if j == 0:
                cur[0] = min(i, BIG)
                continue
            if ca == b[j - 1]:
                v = prev[j - 1]
            else:
                v = prev[j - 1]
                if j <= top and prev[j] < v:
                    v = prev[j]
                if j - 1 >= lo and cur[j - 1] < v:
                    v = cur[j - 1]
                v += 1
            cur[j] = v if v < BIG else BIG
        prev, cur = cur, prev
    print(prev[m] if prev[m] <= k else -1)
