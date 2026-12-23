import sys
from collections import Counter


def main():
    data = sys.stdin.buffer.read().split()
    n = int(data[0])
    # bytes keys: Python randomises the hash of bytes and str per run, so no fixed input can attack it
    c = Counter(data[1:1 + n])
    q = int(data[1 + n])
    print('\n'.join(str(c.get(x, 0)) for x in data[2 + n:2 + n + q]))


main()
