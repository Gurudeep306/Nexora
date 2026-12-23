import heapq
import sys


def main():
    data = sys.stdin.buffer.read().split()
    n, k = int(data[0]), int(data[1])
    h, out = [], []
    for t in data[2:2 + n]:
        heapq.heappush(h, int(t))
        if len(h) > k:                            # the window holds k + 1 values
            out.append(heapq.heappop(h))
    while h:
        out.append(heapq.heappop(h))
    print(' '.join(map(str, out)))


main()
