import sys


def main():
    v = list(map(int, sys.stdin.read().split()))
    n, a = v[0], v[1:1 + v[0]]
    rows, w = [], 1
    while w < n:
        out = []
        for lo in range(0, n, 2 * w):
            L, R = a[lo:lo + w], a[lo + w:lo + 2 * w]
            i = j = 0
            while i < len(L) and j < len(R):
                if L[i] <= R[j]:
                    out.append(L[i]); i += 1
                else:
                    out.append(R[j]); j += 1
            out.extend(L[i:])
            out.extend(R[j:])
        a = out
        rows.append(' '.join(map(str, a)))
        w *= 2
    print('\n'.join(rows))


main()
