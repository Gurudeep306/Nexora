import sys
from collections import Counter


def main():
    data = sys.stdin.buffer.read().split()
    n, k = int(data[0]), int(data[1])
    c = Counter(map(int, data[2:2 + n]))
    if k == 0:
        print(sum(1 for x in c if c[x] >= 2))
    else:
        print(sum(1 for x in c if x + k in c))


main()
