import sys


def main():
    N = 10**6
    sieve = bytearray([1]) * (N + 1)
    sieve[0] = sieve[1] = 0
    p = 2
    while p * p <= N:
        if sieve[p]:
            sieve[p * p::p] = bytearray(len(range(p * p, N + 1, p)))   # cross out multiples
        p += 1
    pi = [0] * (N + 1)
    c = 0
    for x in range(N + 1):
        c += sieve[x]
        pi[x] = c                                                        # primes <= x
    v = sys.stdin.buffer.read().split()
    q = int(v[0])
    out = []
    for i in range(q):
        a, b = int(v[1 + 2 * i]), int(v[2 + 2 * i])
        out.append(pi[b] - pi[a - 1])
    print('\n'.join(map(str, out)))


main()
