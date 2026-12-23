import sys


def main():
    data = sys.stdin.buffer.read().split()
    n, k = int(data[0]), int(data[1])
    first = {0: -1}
    r = 0
    for j in range(n):
        r = (r + int(data[2 + j])) % k
        f = first.get(r)
        if f is None:
            first[r] = j
        elif j - f >= 2:
            print('YES')
            return
    print('NO')


main()
