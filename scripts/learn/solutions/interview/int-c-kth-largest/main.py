import sys
import heapq


def main():
    data = sys.stdin.buffer.read().split()
    n, k = int(data[0]), int(data[1])
    heap = []  # the k highest so far
    for x in map(int, data[2:2 + n]):
        if len(heap) < k:
            heapq.heappush(heap, x)
        elif x > heap[0]:
            heapq.heapreplace(heap, x)  # drop the smallest, add x
    print(heap[0])


main()
