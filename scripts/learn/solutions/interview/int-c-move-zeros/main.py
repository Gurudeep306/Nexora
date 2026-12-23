import sys


def main():
    data = sys.stdin.buffer.read().split()
    n = int(data[0])
    a = [int(x) for x in data[1:1 + n]]
    w = 0  # a[0..w-1] = the non-zeros so far
    for x in a:
        if x != 0:
            a[w] = x
            w += 1
    for i in range(w, n):
        a[i] = 0
    print(' '.join(map(str, a)))


main()
