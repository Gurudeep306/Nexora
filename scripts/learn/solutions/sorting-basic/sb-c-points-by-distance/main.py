import sys


def main():
    v = list(map(int, sys.stdin.buffer.read().split()))
    n = v[0]
    pts = [(v[1 + 2 * i], v[2 + 2 * i]) for i in range(n)]
    pts.sort(key=lambda p: (p[0] * p[0] + p[1] * p[1], p[0], p[1]))
    print('\n'.join(f"{x} {y}" for x, y in pts))


main()
