import sys
from collections import Counter


def main():
    data = sys.stdin.buffer.read().split()
    n, k = int(data[0]), int(data[1])
    cnt = Counter({0: 1})
    p = total = 0
    for x in data[2:2 + n]:
        p += int(x)
        r = p % k                      # Python's % is already in 0..k-1
        total += cnt[r]
        cnt[r] += 1
    print(total)


main()
