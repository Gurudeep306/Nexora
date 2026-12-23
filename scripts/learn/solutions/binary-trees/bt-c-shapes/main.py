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
    from collections import deque

    full = all((L[i] == 0) == (R[i] == 0) for i in range(1, n + 1))

    complete, gap = True, False
    q = deque([1])
    while q:
        x = q.popleft()
        for c in (L[x], R[x]):
            if c == 0:
                gap = True
            else:
                if gap:
                    complete = False   # a node after an empty slot
                q.append(c)

    def height(x):
        return 0 if x == 0 else 1 + max(height(L[x]), height(R[x]))

    h = height(1)
    perfect = n == (1 << h) - 1
    yn = lambda b: 'YES' if b else 'NO'
    print(yn(full), yn(complete), yn(perfect), sep='\n')


main()
