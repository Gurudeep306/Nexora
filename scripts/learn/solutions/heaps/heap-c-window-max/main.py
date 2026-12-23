import heapq
import sys


def main():
    data = sys.stdin.buffer.read().split()
    n, k = int(data[0]), int(data[1])
    a = list(map(int, data[2:2 + n]))
    h, out = [], []
    for i, x in enumerate(a):
        heapq.heappush(h, (-x, i))                # (−value, index): largest value on top
        if i >= k - 1:
            while h[0][1] <= i - k:               # the top left the window: drop it now
                heapq.heappop(h)
            out.append(-h[0][0])
    print(' '.join(map(str, out)))


main()
