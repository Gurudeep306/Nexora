import heapq
import sys


def main():
    data = sys.stdin.buffer.read().split()
    n, k = int(data[0]), int(data[1])
    a = list(map(int, data[2:2 + n]))
    heapq.heapify(a)
    for _ in range(k):
        heapq.heapreplace(a, -a[0])               # always flip the smallest value
    print(sum(a))


main()
