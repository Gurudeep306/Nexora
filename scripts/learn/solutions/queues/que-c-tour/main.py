import sys


def main():
    data = sys.stdin.buffer.read().split()
    n = int(data[0])
    gas = list(map(int, data[1:1 + n]))
    cost = list(map(int, data[1 + n:1 + 2 * n]))
    if sum(gas) < sum(cost):
        print(-1)
        return
    start = tank = 0
    for i in range(n):
        tank += gas[i] - cost[i]
        if tank < 0:                 # no pump from start to i can work
            start, tank = i + 1, 0
    print(start)


main()
