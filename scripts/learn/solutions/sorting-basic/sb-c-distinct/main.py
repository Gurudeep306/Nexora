import sys


def main():
    v = sys.stdin.buffer.read().split()
    n = int(v[0])
    a = sorted(map(int, v[1:1 + n]))
    distinct = 1
    for i in range(1, n):
        if a[i] != a[i - 1]:
            distinct += 1
    print(distinct)


main()
