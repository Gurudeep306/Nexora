import sys


def main():
    data = sys.stdin.buffer.read().split()
    n = int(data[0])
    x = [int(data[1 + 2 * i]) for i in range(n)]
    y = [int(data[2 + 2 * i]) for i in range(n)]
    left = right = False
    for i in range(n):
        a, b = i - 1, (i + 1) % n                 # the corner i, with its neighbours
        c = (x[i] - x[a]) * (y[b] - y[i]) - (y[i] - y[a]) * (x[b] - x[i])
        left |= c > 0
        right |= c < 0
    print('NO' if left and right else 'YES')


main()
