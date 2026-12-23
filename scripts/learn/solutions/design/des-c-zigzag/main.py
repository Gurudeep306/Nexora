import sys
from collections import deque


def main():
    t = sys.stdin.read().split()
    k, p = int(t[0]), 1
    lists = []
    for _ in range(k):
        m = int(t[p])
        lists.append(t[p + 1:p + 1 + m])
        p += 1 + m
    q = deque((i, 0) for i in range(k) if lists[i])      # (list, position)
    out = []
    while q:
        i, j = q.popleft()
        out.append(lists[i][j])
        if j + 1 < len(lists[i]):
            q.append((i, j + 1))                         # back of the line
    print(' '.join(out) if out else 'EMPTY')


main()
