import sys

W = [[0] * 172 for _ in range(19)]      # W[t][s]: strings of t free digits with digit sum s
W[0][0] = 1
for t in range(1, 19):
    for s in range(172):
        W[t][s] = sum(W[t - 1][s - d] for d in range(min(9, s) + 1))


def upto(N, S):                         # numbers in [0, N] with digit sum S
    if N < 0:
        return 0
    D = list(map(int, str(N)))
    L = len(D)
    tot = used = 0
    for i, dig in enumerate(D):
        tail = L - 1 - i
        for d in range(dig):            # a smaller digit here frees the tail
            need = S - used - d
            if 0 <= need <= 9 * tail:
                tot += W[tail][need]
        used += dig
        if used > S:
            return tot
    return tot + (used == S)            # N itself


def main():
    v = list(map(int, sys.stdin.read().split()))
    q = v[0]
    out = []
    for i in range(q):
        a, b, S = v[1 + 3 * i:4 + 3 * i]
        out.append(upto(b, S) - upto(a - 1, S))
    print('\n'.join(map(str, out)))

main()
