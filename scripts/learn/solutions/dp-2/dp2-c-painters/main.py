import sys

v = list(map(int, sys.stdin.read().split()))
n, k, a = v[0], v[1], v[2:]
pre = [0]
for x in a:
    pre.append(pre[-1] + x)
best = pre[:]                                  # one painter does everything
for _ in range(2, k + 1):
    nb = [0] * (n + 1)
    for j in range(1, n + 1):
        pj = pre[j]
        m = best[j]                            # the last painter paints nothing
        for i in range(j - 1, -1, -1):
            block = pj - pre[i]                # last painter: boards i+1..j
            if block >= m:                     # blocks only grow from here
                break
            c = best[i] if best[i] > block else block
            if c < m:
                m = c
        nb[j] = m
    best = nb
print(best[n])
