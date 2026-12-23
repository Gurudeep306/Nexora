import sys


def shape(w):
    first = {}
    return [first.setdefault(c, len(first)) for c in w]


def main():
    a, b = sys.stdin.read().split()[:2]
    print('YES' if len(a) == len(b) and shape(a) == shape(b) else 'NO')


main()
