import sys
from math import isqrt  # exact integer square root (Python 3.8+)


def main():
    data = sys.stdin.read().split()
    q = int(data[0])
    print('\n'.join(str(isqrt(int(x))) for x in data[1:1 + q]))


main()
