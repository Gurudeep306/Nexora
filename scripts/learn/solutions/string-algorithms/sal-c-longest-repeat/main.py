import sys

M1, M2, B1, B2 = 67108859, 67108837, 131, 137


def main():
    s = sys.stdin.buffer.read().split()[0]
    n = len(s)
    h1 = [0] * (n + 1); h2 = [0] * (n + 1)
    p1 = [1] * (n + 1); p2 = [1] * (n + 1)
    for i in range(n):
        h1[i + 1] = (h1[i] * B1 + s[i]) % M1
        h2[i + 1] = (h2[i] * B2 + s[i]) % M2
        p1[i + 1] = p1[i] * B1 % M1
        p2[i + 1] = p2[i] * B2 % M2

    def repeats(L):                     # does some window of length L occur twice?
        a, b = p1[L], p2[L]
        seen = set()
        for i in range(n - L + 1):
            key = ((h1[i + L] - h1[i] * a) % M1) * M2 + (h2[i + L] - h2[i] * b) % M2
            if key in seen:
                return True
            seen.add(key)
        return False

    lo, hi = 0, n - 1                   # repeats(lo) is true
    while lo < hi:
        mid = (lo + hi + 1) // 2
        if repeats(mid):
            lo = mid
        else:
            hi = mid - 1
    print(lo)


main()
