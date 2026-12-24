import heapq
import sys


def main():
    data = sys.stdin.buffer.read().split()
    n = int(data[0])
    cs = sorted(((int(data[1 + 2 * i]), int(data[2 + 2 * i])) for i in range(n)), key=lambda c: c[1])
    taken, time = [], 0                           # taken: durations, negated
    for d, last in cs:
        heapq.heappush(taken, -d)
        time += d
        if time > last:
            time += heapq.heappop(taken)          # drop the longest
    print(len(taken))


main()
