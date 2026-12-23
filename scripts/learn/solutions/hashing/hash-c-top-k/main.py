import sys
from collections import Counter


def main():
    data = sys.stdin.buffer.read().split()
    n, k = int(data[0]), int(data[1])
    c = Counter(map(int, data[2:2 + n]))
    print(' '.join(map(str, sorted(c, key=lambda x: (-c[x], x))[:k])))


main()
