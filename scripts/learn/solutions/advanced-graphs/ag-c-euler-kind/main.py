import sys


def main():
    data = sys.stdin.buffer.read().split()
    n, m = int(data[0]), int(data[1])
    parent = list(range(n + 1))

    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    deg = [0] * (n + 1)
    for i in range(m):
        u, v = int(data[2 + 2 * i]), int(data[3 + 2 * i])
        deg[u] += 1
        deg[v] += 1
        parent[find(u)] = find(v)
    roots = set(find(v) for v in range(1, n + 1) if deg[v])
    odd = sum(d % 2 for d in deg)
    if len(roots) > 1:
        print('none')
    else:
        print('circuit' if odd == 0 else 'path' if odd == 2 else 'none')


main()
