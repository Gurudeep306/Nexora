import sys
from collections import Counter


def main():
    data = sys.stdin.buffer.read().split()
    n = int(data[0])
    A, B, C, D = (list(map(int, data[1 + i * n:1 + (i + 1) * n])) for i in range(4))
    ab = Counter(a + b for a in A for b in B)
    get = ab.get
    print(sum(get(-(c + d), 0) for c in C for d in D))


main()
