import sys


def main():
    data = sys.stdin.buffer.read().split()
    MOD = 10**9 + 7
    n = int(data[0])
    c = [1] + [0] * n
    for m in range(1, n + 1):
        # r is the root: r - 1 keys left, m - r keys right
        c[m] = sum(c[r - 1] * c[m - r] for r in range(1, m + 1)) % MOD
    print(c[n])


main()
