import sys

sys.setrecursionlimit(10000)


def main():
    data = sys.stdin.buffer.read().split()
    n = int(data[0])
    a = [int(x) for x in data[1:1 + n]]
    out = []
    i = 0

    def build(low, high):
        nonlocal i
        if i == n or not (low < a[i] < high):
            return
        k = a[i]
        i += 1
        build(low, k)
        build(k, high)
        out.append(k)

    build(float('-inf'), float('inf'))
    print(' '.join(map(str, out)))


main()
