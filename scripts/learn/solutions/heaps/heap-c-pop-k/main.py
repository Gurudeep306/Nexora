import sys


def main():
    data = sys.stdin.buffer.read().split()
    n, k = int(data[0]), int(data[1])
    a = list(map(int, data[2:2 + n]))
    out = []
    for _ in range(k):
        out.append(a[0])
        last = a.pop()                            # the last leaf fills the hole
        if not a:
            break
        a[0] = last
        i, m = 0, len(a)
        while True:                               # sift down
            c = 2 * i + 1
            if c >= m:
                break
            if c + 1 < m and a[c + 1] < a[c]:
                c += 1
            if not a[c] < a[i]:
                break
            a[i], a[c] = a[c], a[i]
            i = c
    print(' '.join(map(str, out)))
    print(' '.join(map(str, a)) if a else 'EMPTY')


main()
