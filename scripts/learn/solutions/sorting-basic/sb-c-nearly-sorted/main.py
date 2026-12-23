import sys


def main():
    v = list(map(int, sys.stdin.buffer.read().split()))
    n = v[0]
    a = v[2:2 + n]
    # Insertion sort is O(n·k) here, but in Python the built-in sort is faster still.
    a.sort()
    print(' '.join(map(str, a)))


main()
