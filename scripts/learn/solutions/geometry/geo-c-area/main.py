import sys


def main():
    data = list(map(int, sys.stdin.buffer.read().split()))
    n = data[0]
    x, y = data[1::2], data[2::2]
    s = 0
    for i in range(n):
        j = (i + 1) % n
        s += x[i] * y[j] - x[j] * y[i]            # cross(P_i, P_(i+1))
    s = abs(s)                                    # twice the area
    print(f'{s // 2}.5' if s % 2 else s // 2)


main()
