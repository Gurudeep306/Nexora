import sys

v = list(map(int, sys.stdin.read().split()))
n, k = v[0], v[1]
a = sorted(v[2:2 + n], reverse=True)      # biggest first: dead ends show early
total = sum(a)
target = total // k
bucket = [0] * k


def go(i):
    if i == n:                            # all placed, none over: all exactly full
        return True
    seen = set()
    for j in range(k):
        if bucket[j] + a[i] > target or bucket[j] in seen:   # same load: same situation
            continue
        seen.add(bucket[j])
        bucket[j] += a[i]
        if go(i + 1):
            return True
        bucket[j] -= a[i]
    return False


print('YES' if total % k == 0 and a[0] <= target and go(0) else 'NO')
