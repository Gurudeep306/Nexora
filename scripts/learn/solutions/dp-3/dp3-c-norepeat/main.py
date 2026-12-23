import sys


def upto(N):                            # numbers in [0, N] with no twin digits
    if N < 0:
        return 0
    D = list(map(int, str(N)))
    L = len(D)
    tot = 1 + sum(9 ** ln for ln in range(1, L))     # 0 and every shorter number
    for i in range(L):
        tail = L - 1 - i
        for d in range(1 if i == 0 else 0, D[i]):
            if i == 0 or d != D[i - 1]:
                tot += 9 ** tail
        if i > 0 and D[i] == D[i - 1]:  # N's own prefix has a twin
            return tot
    return tot + (N > 0)                # N itself (0 was counted already)


def main():
    v = list(map(int, sys.stdin.read().split()))
    q = v[0]
    print('\n'.join(str(upto(v[2 + 2 * i]) - upto(v[1 + 2 * i] - 1)) for i in range(q)))

main()
