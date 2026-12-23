import sys


def main():
    data = sys.stdin.buffer.read().split()
    ax, ay, bx, by, n = map(int, data[:5])
    ux, uy = bx - ax, by - ay
    left = right = on = 0
    for i in range(n):
        px, py = int(data[5 + 2 * i]), int(data[6 + 2 * i])
        c = ux * (py - ay) - uy * (px - ax)        # orient(A, B, P)
        if c > 0:
            left += 1
        elif c < 0:
            right += 1
        else:
            on += 1
    print(left, right, on)


main()
