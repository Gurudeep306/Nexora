import sys
from collections import Counter


def main():
    data = sys.stdin.buffer.read().split()
    n = int(data[0])
    c = Counter(map(int, data[1:1 + n]))
    r = sorted(x for x in c if 3 * c[x] > n)
    print(' '.join(map(str, r)) if r else -1)


main()
