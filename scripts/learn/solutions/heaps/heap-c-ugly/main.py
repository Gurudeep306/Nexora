import heapq
import sys


def main():
    data = sys.stdin.buffer.read().split()
    n, k = int(data[0]), int(data[1])
    ps = list(map(int, data[2:2 + k]))
    LIM = 10**18
    h, x = [1], 1
    for _ in range(n):
        x = heapq.heappop(h)
        while h and h[0] == x:                    # the same number can arrive several ways
            heapq.heappop(h)
        for p in ps:
            if x <= LIM // p:
                heapq.heappush(h, x * p)
    print(x)


main()
