import heapq
import sys


def main():
    data = sys.stdin.buffer.read().split()
    n, p = int(data[0]), int(data[1])
    lo, hi, out = [], [], []                      # lo: the r smallest, negated
    for i, t in enumerate(data[2:2 + n], 1):
        x = int(t)
        if lo and x < -lo[0]:
            heapq.heappush(hi, -heapq.heappushpop(lo, -x))
        else:
            heapq.heappush(hi, x)
        r = (p * i + 99) // 100
        while len(lo) < r:
            heapq.heappush(lo, -heapq.heappop(hi))
        out.append(-lo[0])
    print(' '.join(map(str, out)))


main()
