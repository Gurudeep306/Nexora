import sys


def main():
    v = sys.stdin.read().split()
    n = int(v[0])
    a = sorted(map(int, v[1:1 + n]))
    res = 0
    for i in range(n):
        if i and a[i] == a[i - 1]:
            continue                       # same smallest value: same triples
        lo, hi = i + 1, n - 1
        while lo < hi:
            t = a[i] + a[lo] + a[hi]
            if t < 0:
                lo += 1
            elif t > 0:
                hi -= 1
            else:
                res += 1
                x, y = a[lo], a[hi]
                while lo < hi and a[lo] == x:   # skip copies of this pair
                    lo += 1
                while lo < hi and a[hi] == y:
                    hi -= 1
    print(res)


main()
