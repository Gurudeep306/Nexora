import sys


def main():
    data = sys.stdin.buffer.read().split()
    n, t = int(data[0]), int(data[1])
    pos = {}
    for j in range(n):
        x = int(data[2 + j])
        i = pos.get(t - x)
        if i is not None:
            print(i, j)
            return
        pos.setdefault(x, j)
    print(-1)


main()
