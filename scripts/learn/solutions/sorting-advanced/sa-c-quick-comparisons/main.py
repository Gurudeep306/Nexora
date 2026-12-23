import sys


def main():
    v = list(map(int, sys.stdin.buffer.read().split()))
    n, a = v[0], v[1:1 + v[0]]
    cnt = 0
    stack = [(0, n - 1)]
    while stack:
        lo, hi = stack.pop()
        if lo >= hi:
            continue
        cnt += hi - lo
        p, i = a[hi], lo - 1
        for j in range(lo, hi):
            if a[j] <= p:
                i += 1
                a[i], a[j] = a[j], a[i]
        a[i + 1], a[hi] = a[hi], a[i + 1]
        m = i + 1
        stack.append((m + 1, hi))
        stack.append((lo, m - 1))
    print(cnt)


main()
