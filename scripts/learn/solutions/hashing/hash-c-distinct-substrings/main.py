import sys


def main():
    data = sys.stdin.read().split()
    n, k, s = int(data[0]), int(data[1]), data[2]
    M1, M2, B1, B2 = 1000000007, 998244353, 131, 137
    p1, p2 = pow(B1, k, M1), pow(B2, k, M2)
    h1 = h2 = 0
    seen = set()
    codes = s.encode()
    for i in range(n):
        c = codes[i]
        h1 = (h1 * B1 + c) % M1
        h2 = (h2 * B2 + c) % M2
        if i >= k:
            o = codes[i - k]
            h1 = (h1 - o * p1) % M1
            h2 = (h2 - o * p2) % M2
        if i >= k - 1:
            seen.add(h1 << 32 | h2)
    print(len(seen))


main()
