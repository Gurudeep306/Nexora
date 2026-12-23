import sys


def main():
    data = sys.stdin.buffer.read().split()
    n, t = int(data[0]), int(data[1])
    a = data[2:2 + n]
    first = {}  # value -> smallest index seen
    for j in range(n):
        x = int(a[j])
        i = first.get(t - x)
        if i is not None:
            print(i, j)
            return
        if x not in first:
            first[x] = j
    print(-1)


main()
