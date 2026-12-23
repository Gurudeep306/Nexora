import sys


def main():
    v = sys.stdin.buffer.read().split()
    n, q = int(v[0]), int(v[1])
    a = list(map(int, v[2:2 + n]))
    out = []
    for t in v[2 + n:2 + n + q]:
        x = int(t)
        lo, hi, ans = 0, n - 1, -1
        while lo <= hi:
            mid = (lo + hi) // 2
            if a[mid] == x:
                ans = mid
                break
            if a[lo] <= a[mid]:
                if a[lo] <= x < a[mid]:
                    hi = mid - 1
                else:
                    lo = mid + 1
            else:
                if a[mid] < x <= a[hi]:
                    lo = mid + 1
                else:
                    hi = mid - 1
        out.append(ans)
    sys.stdout.write('\n'.join(map(str, out)) + '\n')


main()
