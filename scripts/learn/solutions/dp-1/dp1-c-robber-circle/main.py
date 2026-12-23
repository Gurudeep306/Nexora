import sys


def line(a):
    prev2 = prev1 = 0
    for x in a:
        prev2, prev1 = prev1, max(prev1, prev2 + x)
    return prev1


v = list(map(int, sys.stdin.buffer.read().split()))
a = v[1:1 + v[0]]
print(a[0] if len(a) == 1 else max(line(a[1:]), line(a[:-1])))   # leave out first, or last
