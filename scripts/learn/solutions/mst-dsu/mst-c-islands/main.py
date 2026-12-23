import sys

data = sys.stdin.buffer.read().split()
R, C, k = int(data[0]), int(data[1]), int(data[2])
parent = list(range(R * C))
land = [False] * (R * C)


def find(x):
    while parent[x] != x:
        parent[x] = parent[parent[x]]
        x = parent[x]
    return x


count = 0
out = []
for i in range(k):
    r, c = int(data[3 + 2 * i]) - 1, int(data[4 + 2 * i]) - 1
    x = r * C + c
    if not land[x]:
        land[x] = True
        count += 1  # a new island of one cell
        for rr, cc in ((r - 1, c), (r + 1, c), (r, c - 1), (r, c + 1)):
            if 0 <= rr < R and 0 <= cc < C and land[rr * C + cc]:
                a, b = find(x), find(rr * C + cc)
                if a != b:  # two islands become one
                    parent[a] = b
                    count -= 1
    out.append(count)
print(' '.join(map(str, out)))
