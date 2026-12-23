import sys


def main():
    v = sys.stdin.buffer.read().split()
    r, c = int(v[0]), int(v[1])
    j, best, row = c, 0, -1
    for i in range(r):
        base = 2 + i * c
        while j > 0 and v[base + j - 1] == b'1':
            j -= 1
            best, row = c - j, i
    print(row, best)


main()
