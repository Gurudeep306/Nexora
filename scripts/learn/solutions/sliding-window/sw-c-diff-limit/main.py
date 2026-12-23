import sys
from collections import deque


def main():
    v = list(map(int, sys.stdin.buffer.read().split()))
    n, lim = v[0], v[1]
    a = v[2:2 + n]
    mx, mn = deque(), deque()
    l = best = 0
    for r in range(n):
        x = a[r]
        while mx and a[mx[-1]] <= x:
            mx.pop()
        mx.append(r)
        while mn and a[mn[-1]] >= x:
            mn.pop()
        mn.append(r)
        while a[mx[0]] - a[mn[0]] > lim:
            l += 1
            if mx[0] < l:
                mx.popleft()
            if mn[0] < l:
                mn.popleft()
        if r - l + 1 > best:
            best = r - l + 1
    print(best)


main()
