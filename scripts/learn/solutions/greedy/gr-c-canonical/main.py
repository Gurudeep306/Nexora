import sys

v = list(map(int, sys.stdin.buffer.read().split()))
k = v[0]
c = v[1:1 + k]


def first_failure():
    if k < 2:
        return -1
    B = c[-1] + c[-2]          # a failure, if any, is below this
    best = [0] + [10**9] * B
    for a in range(1, B + 1):
        for x in c:
            if x > a:
                break
            if best[a - x] + 1 < best[a]:
                best[a] = best[a - x] + 1
    desc = c[::-1]
    for x in range(1, B + 1):
        a, g = x, 0
        for coin in desc:      # greedy's count
            g += a // coin
            a %= coin
        if g > best[x]:
            return x
    return -1


print(first_failure())
