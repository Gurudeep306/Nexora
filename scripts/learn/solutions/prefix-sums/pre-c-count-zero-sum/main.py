import sys
from collections import Counter


def main():
    data = sys.stdin.buffer.read().split()
    n = int(data[0])
    seen = Counter({0: 1})
    p = cnt = 0
    for x in data[1:1 + n]:
        p += int(x)
        cnt += seen[p]
        seen[p] += 1
    print(cnt)


main()
