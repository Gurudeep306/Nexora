import sys


def main():
    v = sys.stdin.buffer.read().split()
    n = int(v[0])
    a = sorted(map(int, v[1:1 + n]))
    print(' '.join(map(str, a)))


main()
