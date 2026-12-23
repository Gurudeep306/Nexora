a = input().strip()
b = input().strip()
f = [-1] * 26
g = [-1] * 26
ok = len(a) == len(b)
for x, y in zip(a, b):
    x, y = ord(x) - 97, ord(y) - 97
    if (f[x] != -1 and f[x] != y) or (g[y] != -1 and g[y] != x):
        ok = False
        break
    f[x], g[y] = y, x
print('YES' if ok else 'NO')
