import sys
from itertools import accumulate


def main():
    data = sys.stdin.buffer.read().split()
    n = int(data[0])
    low = min(accumulate(map(int, data[1:1 + n])))
    print(max(1, 1 - low))


main()
