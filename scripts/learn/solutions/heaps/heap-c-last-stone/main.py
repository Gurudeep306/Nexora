import heapq
import sys


def main():
    data = sys.stdin.buffer.read().split()
    n = int(data[0])
    h = [-int(t) for t in data[1:1 + n]]          # negated: a max-heap
    heapq.heapify(h)
    while len(h) > 1:
        y = -heapq.heappop(h)
        x = -heapq.heappop(h)
        if y != x:
            heapq.heappush(h, -(y - x))
    print(-h[0] if h else 0)


main()
