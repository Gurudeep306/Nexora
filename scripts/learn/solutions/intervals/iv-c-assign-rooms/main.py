import heapq
import sys


def main():
    v = sys.stdin.buffer.read().split()
    n = int(v[0])
    S = [int(v[1 + 2 * i]) for i in range(n)]
    E = [int(v[2 + 2 * i]) for i in range(n)]
    order = sorted(range(n), key=lambda i: (S[i], i))
    busy, free, room, count = [], [], [0] * n, 0
    for i in order:
        while busy and busy[0][0] <= S[i]:
            heapq.heappush(free, heapq.heappop(busy)[1])
        if free:
            r = heapq.heappop(free)
        else:
            count += 1
            r = count
        room[i] = r
        heapq.heappush(busy, (E[i], r))
    sys.stdout.write(f"{count}\n{' '.join(map(str, room))}\n")


main()
