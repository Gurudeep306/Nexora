import heapq
import sys


def main():
    data = sys.stdin.buffer.read().split()
    k, p = int(data[0]), 1
    lists = []
    for _ in range(k):
        m = int(data[p])
        lists.append(list(map(int, data[p + 1:p + 1 + m])))
        p += 1 + m
    h = [(l[0], i, 0) for i, l in enumerate(lists) if l]   # value, list, position
    heapq.heapify(h)
    out = []
    while h:
        v, i, j = heapq.heappop(h)
        out.append(v)
        if j + 1 < len(lists[i]):                 # the same list moves on
            heapq.heappush(h, (lists[i][j + 1], i, j + 1))
    print(' '.join(map(str, out)))


main()
