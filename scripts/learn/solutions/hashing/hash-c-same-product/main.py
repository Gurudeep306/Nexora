import sys
from collections import Counter


def main():
    data = sys.stdin.buffer.read().split()
    n = int(data[0])
    a = list(map(int, data[1:1 + n]))
    cnt = Counter(a[i] * a[j] for i in range(n) for j in range(i + 1, n))
    print(sum(8 * (c * (c - 1) // 2) for c in cnt.values()))


main()
