import sys


def main():
    v = sys.stdin.buffer.read().split()
    n = int(v[0])
    iv = sorted(((int(v[1 + 2 * i]), int(v[2 + 2 * i])) for i in range(n)), key=lambda x: (x[0], -x[1]))
    far, kept = -1, 0
    for s, e in iv:
        if e > far:
            kept += 1
            far = e
    print(kept)


main()
