import heapq
import sys


def main():
    data = sys.stdin.buffer.read().split()
    n = int(data[0])
    lo, hi, out = [], [], []                      # lo holds the smaller half, negated
    for t in data[1:1 + n]:
        x = int(t)
        if not lo or x <= -lo[0]:
            heapq.heappush(lo, -x)
        else:
            heapq.heappush(hi, x)
        if len(lo) > len(hi) + 1:
            heapq.heappush(hi, -heapq.heappop(lo))
        elif len(hi) > len(lo):
            heapq.heappush(lo, -heapq.heappop(hi))
        if len(lo) > len(hi):
            out.append(str(-lo[0]))
        else:
            s = -lo[0] + hi[0]
            out.append(str(s // 2) + ('.5' if s % 2 else ''))
    print('\n'.join(out))


main()
