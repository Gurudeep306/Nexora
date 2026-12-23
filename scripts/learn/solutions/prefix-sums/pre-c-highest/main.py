import sys
from itertools import accumulate


def main():
    data = sys.stdin.buffer.read().split()
    n = int(data[0])
    print(max(0, max(accumulate(map(int, data[1:1 + n])))))


main()
