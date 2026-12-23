import sys

sys.setrecursionlimit(10000)


def max_matching(nl, nr, eu, ev):
    """Kuhn's matching: give each left node a partner, moving earlier partners
    along an augmenting path when they have another choice."""
    adj = [[] for _ in range(nl)]
    for a, b in zip(eu, ev):
        adj[a].append(b)
    owner = [-1] * nr
    seen_at = [0] * nr

    def go(u, stamp):
        for v in adj[u]:
            if seen_at[v] != stamp:
                seen_at[v] = stamp
                if owner[v] == -1 or go(owner[v], stamp):
                    owner[v] = u
                    return True
        return False

    return sum(1 for u in range(nl) if go(u, u + 1))


def main():
    data = sys.stdin.read().split()
    n, m = int(data[0]), int(data[1])
    g = data[2:2 + n]
    eu, ev = [], []
    for r in range(n):
        for c in range(m):
            if g[r][c] != '.' or (r + c) % 2:
                continue  # black squares on the left
            for rr, cc in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
                if 0 <= rr < n and 0 <= cc < m and g[rr][cc] == '.':
                    eu.append(r * m + c)
                    ev.append(rr * m + cc)
    print(max_matching(n * m, n * m, eu, ev))


main()
