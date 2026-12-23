import sys


def main():
    v = sys.stdin.buffer.read().split()
    n, q = int(v[0]), int(v[1])
    a = list(map(int, v[2:2 + n]))
    lo, hi = 0, n - 1
    while lo < hi:
        mid = (lo + hi) // 2
        if a[mid] < a[mid + 1]:
            lo = mid + 1
        else:
            hi = mid
    p = lo
    out = []
    for t in v[2 + n:2 + n + q]:
        x = int(t)
        ans = -1
        lo, hi = 0, p
        while lo <= hi:
            mid = (lo + hi) // 2
            if a[mid] == x:
                ans = mid
                break
            if a[mid] < x:
                lo = mid + 1
            else:
                hi = mid - 1
        if ans < 0:
            lo, hi = p + 1, n - 1
            while lo <= hi:
                mid = (lo + hi) // 2
                if a[mid] == x:
                    ans = mid
                    break
                if a[mid] > x:
                    lo = mid + 1
                else:
                    hi = mid - 1
        out.append(ans)
    sys.stdout.write('\n'.join(map(str, out)) + '\n')


main()
