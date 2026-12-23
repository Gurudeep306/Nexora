import sys

data = sys.stdin.buffer.read().split()
n = int(data[0])
d = [[int(x) for x in data[1 + i * n:1 + (i + 1) * n]] for i in range(n)]
p = 1 + n * n
k = int(data[p])
out = []
for q in range(k):
    a, b, c = int(data[p + 1 + 3 * q]) - 1, int(data[p + 2 + 3 * q]) - 1, int(data[p + 3 + 3 * q])
    if c < d[a][b]:
        for i in range(n):
            di = d[i]
            via_a, via_b = di[a] + c, di[b] + c
            da, db = d[a], d[b]
            for j in range(n):  # use the new road once, in either direction
                best = min(via_a + db[j], via_b + da[j])
                if best < di[j]:
                    di[j] = best
    out.append(sum(map(sum, d)) // 2)
print(' '.join(map(str, out)))
