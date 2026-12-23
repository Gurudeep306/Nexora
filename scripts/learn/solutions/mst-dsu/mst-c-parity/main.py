import sys

data = sys.stdin.buffer.read().split()
n, m = int(data[0]), int(data[1])
p = list(range(n + 1))
x = [0] * (n + 1)  # parity relative to the parent (to the root after find)


def find(a):
    r, acc = a, 0
    while p[r] != r:
        acc ^= x[r]
        r = p[r]
    while p[a] != a:  # point the path at the root, with parities to the root
        nxt, old = p[a], x[a]
        x[a], p[a] = acc, r
        acc ^= old
        a = nxt
    return r


ans = m
for i in range(m):
    a, b = int(data[2 + 3 * i]) - 1, int(data[3 + 3 * i])
    w = 0 if data[4 + 3 * i] == b'even' else 1
    ra, rb = find(a), find(b)
    if ra == rb:
        if x[a] ^ x[b] != w:
            ans = i
            break
    else:
        p[ra] = rb
        x[ra] = x[a] ^ x[b] ^ w
print(ans)
