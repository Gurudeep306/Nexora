import sys


def main():
    v = sys.stdin.buffer.read().split()
    n = int(v[0])
    a = sorted(map(int, v[1:1 + n]))
    print(min(a[i] - a[i - 1] for i in range(1, n)))


main()
