import sys


def main():
    v = list(map(int, sys.stdin.buffer.read().split()))
    n, a = v[0], v[1:1 + v[0]]
    rank = {x: i for i, x in enumerate(sorted(set(a)))}
    print(' '.join(str(rank[x]) for x in a))


main()
