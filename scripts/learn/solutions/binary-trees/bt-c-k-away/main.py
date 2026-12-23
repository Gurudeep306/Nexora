import sys


def main():
    data = sys.stdin.buffer.read().split()
    n = int(data[0])
    # node i: value val[i], children L[i] and R[i] (0 = none); node 1 is the root
    val = [0] * (n + 1)
    L = [0] * (n + 1)
    R = [0] * (n + 1)
    for i in range(1, n + 1):
        val[i] = int(data[3 * i - 2])
        L[i] = int(data[3 * i - 1])
        R[i] = int(data[3 * i])
    pos = 3 * n + 1  # the next unread token
    target = int(data[pos])
    K = int(data[pos + 1])
    par = [0] * (n + 1)
    for i in range(1, n + 1):
        if L[i]:
            par[L[i]] = i
        if R[i]:
            par[R[i]] = i
    src = val.index(target, 1)
    dist = [-1] * (n + 1)
    dist[src] = 0
    q = [src]
    for x in q:  # the list grows while we walk it: a queue
        for y in (L[x], R[x], par[x]):
            if y and dist[y] < 0:
                dist[y] = dist[x] + 1
                q.append(y)
    res = sorted(val[i] for i in range(1, n + 1) if dist[i] == K)
    print(' '.join(map(str, res)) if res else 'NONE')


main()
