import sys
from collections import deque


def main():
    data = sys.stdin.buffer.read().split()
    n = int(data[0])
    a = sorted(int(x) for x in data[1:1 + n])
    pos = deque(range(n))
    res = [0] * n
    for card in a:
        res[pos.popleft()] = card      # this position is revealed next
        if pos:
            pos.append(pos.popleft())  # next goes to the bottom
    print(' '.join(map(str, res)))


main()
