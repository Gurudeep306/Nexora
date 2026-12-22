import sys


def main():
    data = sys.stdin.buffer.read().split()
    n = int(data[0])
    low, best = int(data[1]), 0
    for k in range(2, 1 + n):
        x = int(data[k])
        if x < low:
            low = x                 # a cheaper day to buy
        elif x - low > best:
            best = x - low          # sell today
    print(best)


main()
