import sys


def main():
    v = list(map(int, sys.stdin.buffer.read().split()))
    n = v[0]
    d = sorted(set(v[1:1 + n]), reverse=True)
    print(d[2] if len(d) >= 3 else d[0])


main()
