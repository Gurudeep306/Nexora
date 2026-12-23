import sys
from math import gcd


def main():
    v = list(map(int, sys.stdin.buffer.read().split()))
    n = v[0]
    a = v[1:1 + n]
    pre = [0] * (n + 1)
    for i in range(n):
        pre[i + 1] = gcd(pre[i], a[i])
    ans, suf = [0] * n, 0
    for i in range(n - 1, -1, -1):
        ans[i] = gcd(pre[i], suf)
        suf = gcd(suf, a[i])
    print(' '.join(map(str, ans)))


main()
