import sys

sys.setrecursionlimit(10000)


def main():
    data = sys.stdin.buffer.read().split()
    n = int(data[0])
    # node i: value val[i], children L[i] and R[i] (0 = none); node 1 is the root
    val = [0] * (n + 1)
    L = [0] * (n + 1)
    R = [0] * (n + 1)
    for i in range(1, n + 1):
        val[i] = int(data[3 * i - 2])
        L[i] = int(data[3 * i - 1])
        R[i] = int(data[3 * i])
    pos = 3 * n + 1  # the next unread token
    MOD = 10**9 + 7
    total = 0

    def walk(x, num):
        nonlocal total
        num = (num * 10 + val[x]) % MOD
        if L[x] == 0 and R[x] == 0:
            total = (total + num) % MOD
            return
        if L[x]:
            walk(L[x], num)
        if R[x]:
            walk(R[x], num)

    walk(1, 0)
    print(total)


main()
