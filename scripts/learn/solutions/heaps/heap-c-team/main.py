import heapq
import sys


def main():
    data = sys.stdin.buffer.read().split()
    n, k = int(data[0]), int(data[1])
    sp = list(map(int, data[2:2 + n]))
    ef = list(map(int, data[2 + n:2 + 2 * n]))
    h, total, best = [], 0, 0                     # h: the k fastest so far
    for e, s in sorted(zip(ef, sp), reverse=True):   # highest efficiency first
        heapq.heappush(h, s)
        total += s
        if len(h) > k:
            total -= heapq.heappop(h)
        best = max(best, total * e)               # e is the smallest efficiency so far
    print(best)


main()
