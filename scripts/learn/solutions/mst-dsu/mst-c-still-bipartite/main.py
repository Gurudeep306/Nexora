import sys

data = sys.stdin.buffer.read().split()
n, m = int(data[0]), int(data[1])
p = list(range(n + 1))
x = [0] * (n + 1)  # colour relative to the parent (to the root after find)


def find(a):
    r, acc = a, 0
    while p[r] != r:
        acc ^= x[r]
        r = p[r]
    while p[a] != a:
        nxt, old = p[a], x[a]
        x[a], p[a] = acc, r
        acc ^= old
        a = nxt
    return r


out = []
ok = True
for i in range(m):
    if ok:
        u, v = int(data[2 + 2 * i]), int(data[3 + 2 * i])
        ru, rv = find(u), find(v)
        if ru == rv:
            if x[u] == x[v]:  # an odd cycle: no split from now on
                ok = False
        else:
            p[ru] = rv
            x[ru] = x[u] ^ x[v] ^ 1
    out.append('1' if ok else '0')
print(''.join(out))
