import sys


def main():
    t = sys.stdin.read().split()
    m = int(t[0]) // 2
    left = [int(t[1 + 2 * j]) for j in range(m)]
    val = [t[2 + 2 * j] for j in range(m)]
    q = int(t[1 + 2 * m])
    p = 2 + 2 * m
    i = 0
    out = []
    for _ in range(q):
        n = int(t[p + 1])
        p += 2
        last = '-1'
        while i < m and n > 0:
            if left[i] >= n:              # this run covers the rest
                left[i] -= n
                last = val[i]
                n = 0
                if left[i] == 0:
                    i += 1
            else:                         # eat the whole run
                n -= left[i]
                i += 1
        out.append(last if n == 0 else '-1')
    print('\n'.join(out))


main()
