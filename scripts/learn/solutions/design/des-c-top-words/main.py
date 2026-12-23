import sys
import heapq


class Worst:
    """Heap entry ordered so that the worst word is the smallest."""
    __slots__ = ('c', 'w')

    def __init__(self, c, w):
        self.c, self.w = c, w

    def __lt__(self, o):               # fewer copies is worse; on a tie, the later word is worse
        return self.c < o.c if self.c != o.c else self.w > o.w


def main():
    t = sys.stdin.read().split()
    q = int(t[0])
    cnt = {}
    p = 1
    out = []
    for _ in range(q):
        if t[p] == 'add':
            cnt[t[p + 1]] = cnt.get(t[p + 1], 0) + 1
            p += 2
            continue
        k = int(t[p + 1])
        p += 2
        heap = []                      # the worst of the best k on top
        for w, c in cnt.items():
            heapq.heappush(heap, Worst(c, w))
            if len(heap) > k:
                heapq.heappop(heap)
        best = []
        while heap:
            best.append(heapq.heappop(heap).w)
        out.append(' '.join(reversed(best)) if best else '-')
    print('\n'.join(out) if out else 'NONE')


main()
