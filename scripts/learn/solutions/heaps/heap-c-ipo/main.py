import heapq
import sys


def main():
    data = sys.stdin.buffer.read().split()
    n, k, w = int(data[0]), int(data[1]), int(data[2])
    pro = list(map(int, data[3:3 + n]))
    cap = list(map(int, data[3 + n:3 + 2 * n]))
    proj = sorted(zip(cap, pro))                  # by capital needed
    h, j = [], 0                                  # h: affordable profits, negated
    for _ in range(k):
        while j < n and proj[j][0] <= w:
            heapq.heappush(h, -proj[j][1])
            j += 1
        if not h:                                 # nothing affordable is left
            break
        w -= heapq.heappop(h)
    print(w)


main()
