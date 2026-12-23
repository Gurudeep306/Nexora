import sys
import heapq


def main():
    t = sys.stdin.read().split()
    q = int(t[0])
    price = {}
    latest = 0
    hi, lo = [], []                  # (-price, time) and (price, time)
    p = 1
    out = []
    for _ in range(q):
        op = t[p]
        if op == 'update':
            time, x = int(t[p + 1]), int(t[p + 2])
            p += 3
            price[time] = x
            latest = max(latest, time)
            heapq.heappush(hi, (-x, time))
            heapq.heappush(lo, (x, time))
            continue
        p += 1
        if op == 'current':
            out.append(str(price[latest]))
        elif op == 'max':
            while price[hi[0][1]] != -hi[0][0]:   # stale: drop it
                heapq.heappop(hi)
            out.append(str(-hi[0][0]))
        else:
            while price[lo[0][1]] != lo[0][0]:
                heapq.heappop(lo)
            out.append(str(lo[0][0]))
    print('\n'.join(out) if out else 'NONE')


main()
