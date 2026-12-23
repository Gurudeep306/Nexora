import sys

a, b = sys.stdin.read().split()
n, m = len(a), len(b)
S = [[0] * (m + 1) for _ in range(n + 1)]          # LCS of a[i:], b[j:]
for i in range(n - 1, -1, -1):
    Si, Sn, ai = S[i], S[i + 1], a[i]
    for j in range(m - 1, -1, -1):
        if ai == b[j]:
            Si[j] = Sn[j + 1] + 1
        else:
            x, y = Sn[j], Si[j + 1]
            Si[j] = x if x > y else y


def nexts(x):
    nx = [[-1] * 26 for _ in range(len(x) + 1)]
    for i in range(len(x) - 1, -1, -1):
        nx[i] = nx[i + 1][:]
        nx[i][ord(x[i]) - 97] = i
    return nx


na, nb = nexts(a), nexts(b)
i = j = 0
need = S[0][0]
out = []
while need:
    for c in range(26):
        p, q = na[i][c], nb[j][c]
        if p >= 0 and q >= 0 and S[p + 1][q + 1] == need - 1:   # c can come next
            out.append(chr(97 + c))
            i, j, need = p + 1, q + 1, need - 1
            break
print(''.join(out))
