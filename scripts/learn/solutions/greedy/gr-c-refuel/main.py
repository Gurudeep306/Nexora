import sys
import heapq

def main():
    v = list(map(int, sys.stdin.buffer.read().split()))
    target, fuel, n = v[0], v[1], v[2]
    passed = []                         # max-heap via negatives
    i = stops = 0
    while fuel < target:
        while i < n and v[3 + 2 * i] <= fuel:
            heapq.heappush(passed, -v[4 + 2 * i])
            i += 1
        if not passed:
            print(-1)
            return
        fuel -= heapq.heappop(passed)   # stop at the richest one, after the fact
        stops += 1
    print(stops)

main()
