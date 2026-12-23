import sys


def upto(N, k):                         # numbers in [0, N] with digit sum divisible by k
    if N < 0:
        return 0
    D = list(map(int, str(N)))
    L = len(D)
    fr = [[0] * k for _ in range(L)]    # fr[t][r]: t free digits with sum ≡ r
    fr[0][0] = 1
    for t in range(1, L):
        prev, cur = fr[t - 1], fr[t]
        for r in range(k):
            w = prev[r]
            if w:
                for d in range(10):
                    cur[(r + d) % k] += w
    tot = used = 0
    for i, dig in enumerate(D):
        tail = L - 1 - i
        for d in range(dig):
            tot += fr[tail][-(used + d) % k]
        used += dig
    return tot + (used % k == 0)        # N itself


def main():
    v = list(map(int, sys.stdin.read().split()))
    q = v[0]
    out = []
    for i in range(q):
        a, b, k = v[1 + 3 * i:4 + 3 * i]
        out.append(upto(b, k) - upto(a - 1, k))
    print('\n'.join(map(str, out)))

main()
