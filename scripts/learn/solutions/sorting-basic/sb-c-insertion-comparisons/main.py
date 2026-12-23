import sys


def main():
    v = list(map(int, sys.stdin.buffer.read().split()))
    n = v[0]
    a = v[1:1 + n]
    inv = 0
    for i in range(n):
        x = a[i]
        inv += sum(1 for y in a[i + 1:] if y < x)
    new_min = 0
    m = a[0]
    for x in a[1:]:
        if x < m:
            new_min += 1
            m = x
    print(inv + (n - 1) - new_min)


main()
