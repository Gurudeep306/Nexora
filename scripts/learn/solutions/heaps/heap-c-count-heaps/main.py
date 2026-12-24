import sys

MOD = 10**9 + 7


def main():
    data = sys.stdin.buffer.read().split()
    q = int(data[0])
    qs = list(map(int, data[1:1 + q]))
    top = max(qs)
    fact = [1] * (top + 1)
    for i in range(1, top + 1):
        fact[i] = fact[i - 1] * i % MOD
    inv = [1] * (top + 1)
    inv[top] = pow(fact[top], MOD - 2, MOD)
    for i in range(top, 0, -1):
        inv[i - 1] = inv[i] * i % MOD
    memo = {0: 1, 1: 1}

    def left_size(n):
        h = n.bit_length() - 1                    # full rows above the last
        if h == 0:
            return 0
        last = n - ((1 << h) - 1)                 # nodes on the last row
        half = 1 << (h - 1)
        return (half - 1) + min(last, half)

    def f(n):
        if n not in memo:
            l = left_size(n)
            r = n - 1 - l
            memo[n] = fact[n - 1] * inv[l] % MOD * inv[r] % MOD * f(l) % MOD * f(r) % MOD
        return memo[n]

    print('\n'.join(str(f(n)) for n in qs))


main()
