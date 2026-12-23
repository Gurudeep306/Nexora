import heapq
import sys


def main():
    v = sys.stdin.buffer.read().split()
    n = int(v[0])
    iv = sorted((int(v[1 + 2 * i]), int(v[2 + 2 * i])) for i in range(n))
    ends = []
    for s, e in iv:
        if ends and ends[0] <= s:
            heapq.heapreplace(ends, e)
        else:
            heapq.heappush(ends, e)
    print(len(ends))


main()
