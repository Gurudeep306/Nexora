import sys


def main():
    data = sys.stdin.buffer.read().split()
    n = int(data[0])
    a, sw = [], []
    for t in data[1:1 + n]:
        a.append(int(t))
        i, s = len(a) - 1, 0
        while i > 0 and a[(i - 1) // 2] > a[i]:        # sift up
            p = (i - 1) // 2
            a[i], a[p] = a[p], a[i]
            i = p
            s += 1
        sw.append(s)
    print(' '.join(map(str, sw)))
    print(' '.join(map(str, a)))


main()
