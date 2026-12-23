import sys

a, b, c = sys.stdin.read().split()
n, m = len(a), len(b)
if n + m != len(c):
    print('NO')
else:
    can = [False] * (m + 1)
    for i in range(n + 1):
        for j in range(m + 1):
            if i == 0 and j == 0:
                can[0] = True
                continue
            from_a = i > 0 and can[j] and a[i - 1] == c[i + j - 1]       # can[j]: row i - 1
            from_b = j > 0 and can[j - 1] and b[j - 1] == c[i + j - 1]   # can[j - 1]: row i
            can[j] = from_a or from_b
    print('YES' if can[m] else 'NO')
