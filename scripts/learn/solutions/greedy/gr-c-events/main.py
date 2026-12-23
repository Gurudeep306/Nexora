import sys
import heapq

def main():
    v = list(map(int, sys.stdin.buffer.read().split()))
    n = v[0]
    ev = sorted((v[1 + 2 * k], v[2 + 2 * k]) for k in range(n))   # by start
    ends = []
    day = i = count = 0
    while i < n or ends:
        if not ends:
            day = max(day, ev[i][0])            # jump over empty days
        while i < n and ev[i][0] <= day:
            heapq.heappush(ends, ev[i][1])
            i += 1
        while ends and ends[0] < day:           # already over
            heapq.heappop(ends)
        if ends:                                # soonest-ending first
            heapq.heappop(ends)
            count += 1
            day += 1
    print(count)

main()
