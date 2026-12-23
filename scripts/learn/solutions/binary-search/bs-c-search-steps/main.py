import sys


def main():
    v = sys.stdin.buffer.read().split()
    n, q = int(v[0]), int(v[1])
    a = list(map(int, v[2:2 + n]))
    out = []
    for t in v[2 + n:2 + n + q]:
        x = int(t)
        lo, hi, seq = 0, n - 1, []
        while lo <= hi:
            mid = (lo + hi) // 2
            seq.append(mid)
            if a[mid] == x:
                break
            if a[mid] < x:
                lo = mid + 1
            else:
                hi = mid - 1
        out.append(' '.join(map(str, seq)))
    sys.stdout.write('\n'.join(out) + '\n')


main()
