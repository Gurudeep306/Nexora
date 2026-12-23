import sys

M = 10**9 + 7


def main():
    data = sys.stdin.buffer.read().split()
    n = int(data[0])
    a = [int(x) % M for x in data[1:1 + n]]  # Python's % is already non-negative
    out = [0] * n
    pre = 1
    for i in range(n):          # product to the left
        out[i] = pre
        pre = pre * a[i] % M
    suf = 1
    for i in range(n - 1, -1, -1):   # times the product to the right
        out[i] = out[i] * suf % M
        suf = suf * a[i] % M
    print(' '.join(map(str, out)))


main()
