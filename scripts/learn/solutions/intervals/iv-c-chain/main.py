import sys


def main():
    v = sys.stdin.buffer.read().split()
    n = int(v[0])
    iv = sorted(((int(v[1 + 2 * i]), int(v[2 + 2 * i])) for i in range(n)), key=lambda x: x[1])
    length, last = 0, -1
    for a, b in iv:
        if a > last:
            length += 1
            last = b
    print(length)


main()
