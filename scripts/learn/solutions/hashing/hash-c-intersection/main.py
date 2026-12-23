import sys


def main():
    data = sys.stdin.buffer.read().split()
    n = int(data[0])
    a = set(map(int, data[1:1 + n]))
    m = int(data[1 + n])
    b = set(map(int, data[2 + n:2 + n + m]))
    c = sorted(a & b)
    print(' '.join(map(str, c)) if c else 'EMPTY')


main()
