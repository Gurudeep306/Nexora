import sys
from collections import deque


def main():
    data = sys.stdin.buffer.read().split()
    n, q = int(data[0]), int(data[1])
    ready = deque((i, int(data[2 + i])) for i in range(n))   # (process, time left)
    finish = [0] * n
    t = 0
    while ready:
        i, left = ready.popleft()
        run = min(q, left)
        t += run
        if left > run:
            ready.append((i, left - run))     # not done: back of the line
        else:
            finish[i] = t
    print(' '.join(map(str, finish)))


main()
