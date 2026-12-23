import sys
from collections import deque


def main():
    data = sys.stdin.buffer.read().split()
    n = int(data[0])
    q = deque(int(x) for x in data[1:1 + n])
    first = deque(q.popleft() for _ in range(n // 2))   # first half waits apart
    for _ in range(n // 2):
        q.append(first.popleft())    # a_i to the back
        q.append(q.popleft())        # then b_i to the back
    print(' '.join(map(str, q)))


main()
