import heapq
import sys


def main():
    data = sys.stdin.buffer.read().split()
    n, k = int(data[0]), int(data[1])
    h = []                                        # the k largest so far
    for t in data[2:2 + n]:
        x = int(t)
        if len(h) < k:
            heapq.heappush(h, x)
        elif x > h[0]:
            heapq.heapreplace(h, x)               # x beats the weakest member
    print(h[0])


main()
