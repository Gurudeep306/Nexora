import sys
from collections import defaultdict


def main():
    data = sys.stdin.buffer.read().split()
    n = int(data[0])
    cnt = defaultdict(int)
    ff = [0] * (n + 2)
    best = maxf = 0
    for L, x in enumerate(data[1:1 + n], 1):
        c = cnt[x]
        ff[c] -= 1
        c += 1
        cnt[x] = c
        ff[c] += 1
        if c > maxf:
            maxf = c
        if (maxf == 1 or ff[maxf] * maxf + 1 == L
                or (ff[maxf] == 1 and ff[maxf - 1] * (maxf - 1) + maxf == L)):
            best = L
    print(best)


main()
