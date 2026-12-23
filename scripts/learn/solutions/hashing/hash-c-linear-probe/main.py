import sys


def main():
    data = sys.stdin.buffer.read().split()
    m, n = int(data[0]), int(data[1])
    t = [-1] * m
    for k in map(int, data[2:2 + n]):
        p = k % m
        while t[p] != -1:
            p = (p + 1) % m
        t[p] = k
    print(' '.join(map(str, t)))


main()
