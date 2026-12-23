import sys


def main():
    v = sys.stdin.buffer.read().split()
    n = int(v[0])
    iv = sorted(((int(v[1 + 2 * i]), int(v[2 + 2 * i])) for i in range(n)), key=lambda x: x[1])
    arrows, point = 0, -1
    for s, e in iv:
        if s > point:
            point = e
            arrows += 1
    print(arrows)


main()
