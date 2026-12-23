import sys


def main():
    data = sys.stdin.buffer.read().split()
    n, k = int(data[0]), int(data[1])
    last = {}
    for i, x in enumerate(data[2:2 + n]):
        j = last.get(x)
        if j is not None and i - j <= k:
            print('YES')
            return
        last[x] = i
    print('NO')


main()
