import sys
from collections import Counter


def main():
    data = sys.stdin.buffer.read().split()
    n = int(data[0])
    c = Counter(map(int, data[1:1 + n]))
    print(min(c, key=lambda x: (-c[x], x)))


main()
