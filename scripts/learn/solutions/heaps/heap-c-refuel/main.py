import heapq
import sys


def main():
    data = sys.stdin.buffer.read().split()
    target, fuel, n = int(data[0]), int(data[1]), int(data[2])
    st = [(int(data[3 + 2 * i]), int(data[4 + 2 * i])) for i in range(n)] + [(target, 0)]
    passed, stops = [], 0                         # fuel of passed stations, negated
    for p, f in st:
        while fuel < p and passed:
            fuel -= heapq.heappop(passed)
            stops += 1
        if fuel < p:
            print(-1)
            return
        heapq.heappush(passed, -f)
    print(stops)


main()
