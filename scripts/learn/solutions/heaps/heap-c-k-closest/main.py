import heapq
import sys


def main():
    data = sys.stdin.buffer.read().split()
    n, k = int(data[0]), int(data[1])
    h = []                                        # negated keys: a max-heap of (dist², x, y)
    for i in range(n):
        x, y = int(data[2 + 2 * i]), int(data[3 + 2 * i])
        heapq.heappush(h, (-(x * x + y * y), -x, -y))
        if len(h) > k:
            heapq.heappop(h)                      # drop the farthest
    best = sorted((-d, -x, -y) for d, x, y in h)
    print('\n'.join(f'{x} {y}' for _, x, y in best))


main()
