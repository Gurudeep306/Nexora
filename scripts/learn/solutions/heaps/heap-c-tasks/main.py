import heapq
import sys


def main():
    lines = sys.stdin.read().split('\n')
    q = int(lines[0])
    h, out = [], []
    for line in lines[1:1 + q]:
        p = line.split()
        if p[0] == 'add':
            heapq.heappush(h, (-int(p[2]), p[1]))   # (−priority, name)
        else:
            out.append(heapq.heappop(h)[1] if h else 'EMPTY')
    print('\n'.join(out))


main()
