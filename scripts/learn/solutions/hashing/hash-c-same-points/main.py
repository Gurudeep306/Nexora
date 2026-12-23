import sys
from collections import Counter


def main():
    data = sys.stdin.buffer.read().split()
    n = int(data[0])
    c = Counter(zip(data[1:1 + 2 * n:2], data[2:2 + 2 * n:2]))   # a tuple key never collides
    print(sum(k * (k - 1) // 2 for k in c.values()))


main()
