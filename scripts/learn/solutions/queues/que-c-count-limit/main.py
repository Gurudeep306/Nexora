import sys
from collections import deque


def main():
    data = sys.stdin.buffer.read().split()
    n, lim = int(data[0]), int(data[1])
    a = list(map(int, data[2:2 + n]))
    mx, mn = deque(), deque()          # decreasing values / increasing values
    lo = total = 0
    for hi, x in enumerate(a):
        while mx and a[mx[-1]] <= x:
            mx.pop()
        while mn and a[mn[-1]] >= x:
            mn.pop()
        mx.append(hi)
        mn.append(hi)
        while a[mx[0]] - a[mn[0]] > lim:
            lo += 1
            if mx[0] < lo:
                mx.popleft()
            if mn[0] < lo:
                mn.popleft()
        total += hi - lo + 1           # every start from lo to hi is valid
    print(total)


main()
