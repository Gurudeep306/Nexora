import heapq
import sys
from collections import Counter


def main():
    data = sys.stdin.buffer.read().split()
    n, k = int(data[0]), int(data[1])
    cnt = Counter(int(t) for t in data[2:2 + n])
    h = []                                        # (count, −value): the root is the worst entry
    for v, c in cnt.items():
        heapq.heappush(h, (c, -v))
        if len(h) > k:
            heapq.heappop(h)                      # evict the weakest
    best = sorted(h, reverse=True)                # best first
    print('\n'.join(f'{-nv} {c}' for c, nv in best))


main()
