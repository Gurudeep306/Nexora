import sys

data = sys.stdin.buffer.read().split()
n = int(data[0])
a = list(map(int, data[1:1 + n]))
q = int(data[1 + n])
qs = list(map(int, data[2 + n:2 + n + q]))


def find(lo, hi, x):
    if lo > hi:
        return -1                    # empty range: not here
    mid = (lo + hi) // 2
    if a[mid] == x:
        return mid
    if x < a[mid]:
        return find(lo, mid - 1, x)
    return find(mid + 1, hi, x)


print(' '.join(str(find(0, n - 1, x)) for x in qs))
