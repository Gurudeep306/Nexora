import sys


def main():
    v = sys.stdin.buffer.read().split()
    n = int(v[0])
    a = list(map(int, v[1:1 + n]))
    print('YES' if all(a[i - 1] <= a[i] for i in range(1, n)) else 'NO')


main()
