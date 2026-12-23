import sys
from itertools import accumulate


def main():
    data = sys.stdin.buffer.read().split()
    n = int(data[0])
    print(' '.join(map(str, accumulate(map(int, data[1:1 + n])))))


main()
