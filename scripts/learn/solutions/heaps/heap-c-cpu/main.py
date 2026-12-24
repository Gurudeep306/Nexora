import heapq
import sys


def main():
    data = sys.stdin.buffer.read().split()
    n = int(data[0])
    s = [int(data[1 + 2 * i]) for i in range(n)]
    d = [int(data[2 + 2 * i]) for i in range(n)]
    order = sorted(range(n), key=lambda i: s[i])
    ready, out, t, j = [], [], 0, 0               # ready: (duration, index)
    while len(out) < n:
        if not ready and t < s[order[j]]:
            t = s[order[j]]                       # idle until the next arrival
        while j < n and s[order[j]] <= t:
            heapq.heappush(ready, (d[order[j]], order[j]))
            j += 1
        dur, i = heapq.heappop(ready)
        out.append(i)
        t += dur
    print(' '.join(map(str, out)))


main()
