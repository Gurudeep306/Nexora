import sys
from collections import deque


def main():
    data = sys.stdin.buffer.read().split()
    n, k = int(data[0]), int(data[1])
    a = list(map(int, data[2:2 + n]))
    mx, mn = deque(), deque()        # decreasing values / increasing values
    total = 0
    for i, x in enumerate(a):
        while mx and a[mx[-1]] <= x:
            mx.pop()
        while mn and a[mn[-1]] >= x:
            mn.pop()
        mx.append(i)
        mn.append(i)
        if mx[0] <= i - k:
            mx.popleft()
        if mn[0] <= i - k:
            mn.popleft()
        if i >= k - 1:
            total += a[mx[0]] - a[mn[0]]
    print(total)


main()
