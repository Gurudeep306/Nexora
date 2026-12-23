import sys

v = list(map(int, sys.stdin.buffer.read().split()))
n, k = v[0], v[1]
a = v[2:2 + n]


def at_most(m):                    # subarrays with at most m different values
    cnt = [0] * (n + 1)
    left = distinct = tot = 0
    for right, x in enumerate(a):
        if cnt[x] == 0:
            distinct += 1
        cnt[x] += 1
        while distinct > m:
            y = a[left]
            cnt[y] -= 1
            if cnt[y] == 0:
                distinct -= 1
            left += 1
        tot += right - left + 1    # every start in [left, right]
    return tot


print(at_most(k) - at_most(k - 1))   # exactly k
