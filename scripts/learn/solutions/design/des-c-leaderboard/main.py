import sys
import heapq


def main():
    t = sys.stdin.read().split()
    q = int(t[0])
    score = {}
    p = 1
    out = []
    for _ in range(q):
        op = t[p]
        if op == 'add':
            pl = int(t[p + 1])
            score[pl] = score.get(pl, 0) + int(t[p + 2])
            p += 3
        elif op == 'reset':
            score.pop(int(t[p + 1]), None)
            p += 2
        else:
            k = int(t[p + 1])
            p += 2
            heap = []                     # min-heap of the best k
            for s in score.values():
                heapq.heappush(heap, s)
                if len(heap) > k:
                    heapq.heappop(heap)   # drop the smallest
            out.append(str(sum(heap)))
    print('\n'.join(out) if out else 'NONE')


main()
