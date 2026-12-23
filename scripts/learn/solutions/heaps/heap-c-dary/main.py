import sys


def main():
    data = sys.stdin.buffer.read().split()
    n, d = int(data[0]), int(data[1])
    a = []
    for t in data[2:2 + n]:
        a.append(int(t))
        i = len(a) - 1
        while i > 0 and a[(i - 1) // d] > a[i]:   # parent in a d-ary heap
            p = (i - 1) // d
            a[i], a[p] = a[p], a[i]
            i = p
    print(' '.join(map(str, a)))


main()
