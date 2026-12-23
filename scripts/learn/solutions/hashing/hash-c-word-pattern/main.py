import sys


def shape(seq):
    first = {}
    return [first.setdefault(x, len(first)) for x in seq]


def main():
    lines = sys.stdin.read().split('\n')
    p = lines[0].strip()
    w = lines[1].split()
    print('YES' if len(p) == len(w) and shape(p) == shape(w) else 'NO')


main()
