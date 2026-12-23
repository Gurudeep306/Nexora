import sys

data = sys.stdin.buffer.read().split()
n, m = int(data[0]), int(data[1])
M = [[0] * n for _ in range(n)]
for i in range(m):
    u = int(data[2 + 2 * i]) - 1
    v = int(data[3 + 2 * i]) - 1
    M[u][v] = M[v][u] = 1  # undirected: the table is symmetric
print('\n'.join(''.join(map(str, row)) for row in M))
