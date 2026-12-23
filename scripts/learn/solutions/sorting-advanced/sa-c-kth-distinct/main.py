import sys


def main():
    v = list(map(int, sys.stdin.buffer.read().split()))
    n, k = v[0], v[1]
    d = sorted(set(v[2:2 + n]))
    print(d[k - 1] if k <= len(d) else 'NONE')


main()
