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
    a = list(map(int, data[1:1 + n]))
    for i in range(n // 2 - 1, -1, -1):          # build a max-heap
        sift_down(a, i, n, True)
    print(' '.join(map(str, a)))
    for end in range(n - 1, 0, -1):
        a[0], a[end] = a[end], a[0]               # the maximum goes to its place
        sift_down(a, 0, end, True)
    print(' '.join(map(str, a)))


main()
