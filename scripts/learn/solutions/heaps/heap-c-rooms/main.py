import heapq
import sys


def main():
    data = sys.stdin.buffer.read().split()
    n = int(data[0])
    iv = sorted((int(data[1 + 2 * i]), int(data[2 + 2 * i])) for i in range(n))   # by start time
    ends, best = [], 0                            # end times of busy rooms
    for s, e in iv:
        while ends and ends[0] <= s:              # these rooms are free again
            heapq.heappop(ends)
        heapq.heappush(ends, e)
        best = max(best, len(ends))
    print(best)


main()
