import sys


def main():
    v = sys.stdin.buffer.read().split()
    n = int(v[0])
    d = [0] * 2052
    for i in range(n):
        d[int(v[1 + 2 * i])] += 1
        d[int(v[2 + 2 * i])] -= 1
    run, best, year = 0, 0, 1950
    for y in range(1950, 2051):
        run += d[y]
        if run > best:
            best, year = run, y
    print(year)


main()
