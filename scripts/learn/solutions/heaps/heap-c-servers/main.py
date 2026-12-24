import heapq
import sys


def main():
    data = sys.stdin.buffer.read().split()
    n, m = int(data[0]), int(data[1])
    w = list(map(int, data[2:2 + n]))
    task = list(map(int, data[2 + n:2 + n + m]))
    free = [(w[i], i) for i in range(n)]          # (weight, index)
    heapq.heapify(free)
    busy, out = [], []                            # (free time, weight, index)

    def release(time):
        while busy and busy[0][0] <= time:
            _, wi, i = heapq.heappop(busy)
            heapq.heappush(free, (wi, i))

    for j, d in enumerate(task):
        t = j
        release(t)
        if not free:                              # wait for the first server
            t = busy[0][0]
            release(t)
        wi, i = heapq.heappop(free)
        out.append(i)
        heapq.heappush(busy, (t + d, wi, i))
    print(' '.join(map(str, out)))


main()
