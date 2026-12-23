import sys


def main():
    v = sys.stdin.buffer.read().split()
    n = int(v[0])
    a = sorted(map(int, v[1:1 + n]))
    print(max(a[-1] * a[-2] * a[-3], a[0] * a[1] * a[-1]))


main()
