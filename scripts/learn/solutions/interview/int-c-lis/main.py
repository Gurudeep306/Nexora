import sys
from bisect import bisect_left


def main():
    v = sys.stdin.buffer.read().split()
    n = int(v[0])
    tails = []                        # tails[L-1]: smallest end of a run of length L
    for x in map(int, v[1:1 + n]):
        i = bisect_left(tails, x)     # first tail >= x
        if i == len(tails):
            tails.append(x)           # x makes a longer run
        else:
            tails[i] = x              # a smaller ending for that length
    print(len(tails))


main()
