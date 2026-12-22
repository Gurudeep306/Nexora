import sys


def main():
    v = sys.stdin.buffer.read().split()
    n = int(v[0])
    h = list(map(int, v[1:1 + n]))
    L, R, lm, rm, water = 0, n - 1, 0, 0, 0
    while L < R:
        if h[L] < h[R]:          # the right holds a taller wall: leftMax decides
            lm = max(lm, h[L])
            water += lm - h[L]
            L += 1
        else:                    # mirrored
            rm = max(rm, h[R])
            water += rm - h[R]
            R -= 1
    print(water)


main()
