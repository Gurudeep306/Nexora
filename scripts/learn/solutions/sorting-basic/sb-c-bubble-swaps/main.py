import sys


def main():
    v = list(map(int, sys.stdin.buffer.read().split()))
    n = v[0]
    a = v[1:1 + n]
    inv = 0
    for i in range(n):
        x = a[i]
        inv += sum(1 for y in a[i + 1:] if y < x)
    print(inv)


main()
