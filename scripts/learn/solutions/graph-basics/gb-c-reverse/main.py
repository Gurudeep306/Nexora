import sys

data = sys.stdin.buffer.read().split()
n, m = int(data[0]), int(data[1])
rev = [[] for _ in range(n + 1)]
for i in range(m):
    u = int(data[2 + 2 * i])
    v = int(data[3 + 2 * i])
    rev[v].append(u)  # u -> v becomes v -> u
out = []
for v in range(1, n + 1):
    a = sorted(rev[v])
    out.append(' '.join(map(str, [len(a)] + a)))
print('\n'.join(out))
