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
    h = [(l[0], i, 0) for i, l in enumerate(lists)]
    heapq.heapify(h)
    hi = max(l[0] for l in lists)
    best = None
    while True:
        lo, i, j = heapq.heappop(h)
        if best is None or hi - lo < best[1] - best[0] or (hi - lo == best[1] - best[0] and lo < best[0]):
            best = (lo, hi)
        if j + 1 == len(lists[i]):                # the bottom cannot rise any more
            break
        nxt = lists[i][j + 1]
        heapq.heappush(h, (nxt, i, j + 1))
        hi = max(hi, nxt)
    print(best[0], best[1])


main()
