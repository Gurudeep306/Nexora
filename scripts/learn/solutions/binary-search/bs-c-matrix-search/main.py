import sys


def main():
    v = sys.stdin.buffer.read().split()
    r, c, q = int(v[0]), int(v[1]), int(v[2])
    flat = list(map(int, v[3:3 + r * c]))
    out = []
    for t in v[3 + r * c:3 + r * c + q]:
        x = int(t)
        lo, hi, ok = 0, r * c - 1, False
        while lo <= hi:
            mid = (lo + hi) // 2
            val = flat[mid]
            if val == x:
                ok = True
                break
            if val < x:
                lo = mid + 1
            else:
                hi = mid - 1
        out.append('YES' if ok else 'NO')
    sys.stdout.write('\n'.join(out) + '\n')


main()
