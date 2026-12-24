import sys


def sift_down(a, i, n, mx=False):
    """Sift a[i] down inside a[:n]; mx=True for a max-heap. Returns the swaps made."""
    s = 0
    while True:
        c = 2 * i + 1
        if c >= n:
            return s
        if c + 1 < n and (a[c + 1] > a[c] if mx else a[c + 1] < a[c]):
            c += 1                                # the better child; ties go left
        if not (a[c] > a[i] if mx else a[c] < a[i]):
            return s
        a[i], a[c] = a[c], a[i]
        i = c
        s += 1


def main():
    data = sys.stdin.buffer.read().split()
    n = int(data[0])
    v = list(map(int, data[1:1 + n]))
    a, up = [], 0
    for x in v:                                   # method 1: push one by one
        a.append(x)
        i = len(a) - 1
        while i > 0 and a[(i - 1) // 2] > a[i]:
            p = (i - 1) // 2
            a[i], a[p] = a[p], a[i]
            i = p
            up += 1
    down = 0
    for i in range(n // 2 - 1, -1, -1):          # method 2: build-heap
        down += sift_down(v, i, n)
    print(up, down)


main()
