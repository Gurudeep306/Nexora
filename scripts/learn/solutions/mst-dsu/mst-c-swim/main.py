import sys

data = sys.stdin.buffer.read().split()
n = int(data[0])
h = [int(x) for x in data[1:1 + n * n]]
N = n * n
parent = list(range(N))
on = [False] * N


def find(x):
    while parent[x] != x:
        parent[x] = parent[parent[x]]
        x = parent[x]
    return x


ans = h[0]
for x in sorted(range(N), key=h.__getitem__):  # the water reaches cells by height
    on[x] = True
    r, c = divmod(x, n)
    for rr, cc in ((r - 1, c), (r + 1, c), (r, c - 1), (r, c + 1)):
        if 0 <= rr < n and 0 <= cc < n and on[rr * n + cc]:
            a, b = find(x), find(rr * n + cc)
            if a != b:
                parent[a] = b
    if on[0] and on[N - 1] and find(0) == find(N - 1):
        ans = h[x]
        break
print(ans)
