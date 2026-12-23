import sys

data = sys.stdin.buffer.read().split()
R, C = int(data[0]), int(data[1])
h = [int(x) for x in data[2:2 + R * C]]  # cell (r, c) at index r * C + c


def climb(starts):
    """Every cell reachable from the coast by stepping to equal or higher neighbours."""
    ok = bytearray(R * C)
    stack = []
    for i in starts:
        if not ok[i]:
            ok[i] = 1
            stack.append(i)
    while stack:
        u = stack.pop()
        r, c = divmod(u, C)
        for good, v in ((r > 0, u - C), (r < R - 1, u + C), (c > 0, u - 1), (c < C - 1, u + 1)):
            if good and not ok[v] and h[v] >= h[u]:
                ok[v] = 1
                stack.append(v)
    return ok


west = climb([c for c in range(C)] + [r * C for r in range(R)])
east = climb([(R - 1) * C + c for c in range(C)] + [r * C + C - 1 for r in range(R)])
print(sum(1 for i in range(R * C) if west[i] and east[i]))
