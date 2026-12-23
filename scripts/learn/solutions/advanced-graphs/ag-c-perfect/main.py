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
    data = sys.stdin.buffer.read().split()
    nl, nr, m = int(data[0]), int(data[1]), int(data[2])
    eu = [int(x) - 1 for x in data[3:3 + 2 * m:2]]
    ev = [int(x) - 1 for x in data[4:4 + 2 * m:2]]
    best = max_matching(nl, nr, eu, ev)
    print('YES' if best == nl else 'NO')


main()
