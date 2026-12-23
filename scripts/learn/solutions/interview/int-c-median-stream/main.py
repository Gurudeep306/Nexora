import sys
import heapq


def main():
    v = sys.stdin.buffer.read().split()
    n = int(v[0])
    lo, hi, out = [], [], []          # lo holds negated values (a max-heap), hi a min-heap
    for x in map(int, v[1:1 + n]):
        if not lo or x <= -lo[0]:
            heapq.heappush(lo, -x)
        else:
            heapq.heappush(hi, x)
        if len(lo) > len(hi) + 1:     # keep |lo| = |hi| or |hi| + 1
            heapq.heappush(hi, -heapq.heappop(lo))
        elif len(hi) > len(lo):
            heapq.heappush(lo, -heapq.heappop(hi))
        out.append(-lo[0])            # the lower median
    print(' '.join(map(str, out)))


main()
