import sys

data = sys.stdin.read().split()
R, C = int(data[0]), int(data[1])
g = bytearray(''.join(data[2:2 + R]), 'ascii')  # cell (r, c) at index r * C + c
FRESH, ROTTEN = ord('1'), ord('2')
ring = [i for i in range(R * C) if g[i] == ROTTEN]  # every rotten orange starts at minute 0
fresh = g.count(FRESH)
minutes = 0
while ring and fresh:
    minutes += 1  # one ring of the BFS = one minute
    nxt = []
    for u in ring:
        r, c = divmod(u, C)
        for ok, v in ((r > 0, u - C), (r < R - 1, u + C), (c > 0, u - 1), (c < C - 1, u + 1)):
            if ok and g[v] == FRESH:
                g[v] = ROTTEN
                fresh -= 1
                nxt.append(v)
    ring = nxt
print(minutes if fresh == 0 else -1)
