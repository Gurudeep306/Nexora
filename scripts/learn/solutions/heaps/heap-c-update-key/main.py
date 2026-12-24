import heapq
import sys


def main():
    lines = sys.stdin.read().split('\n')
    n, q = map(int, lines[0].split())
    key = list(map(int, lines[1].split()))
    h = [(k, i) for i, k in enumerate(key)]
    heapq.heapify(h)
    out = []
    for line in lines[2:2 + q]:
        p = line.split()
        if p[0] == 'set':
            i, v = int(p[1]), int(p[2])
            key[i] = v
            heapq.heappush(h, (v, i))             # the old entry becomes outdated
        else:
            while h[0][0] != key[h[0][1]]:        # skip outdated entries
                heapq.heappop(h)
            out.append(f'{h[0][1]} {h[0][0]}')
    print('\n'.join(out))


main()
