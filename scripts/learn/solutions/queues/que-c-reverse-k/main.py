import sys
from collections import deque


def main():
    data = sys.stdin.buffer.read().split()
    n, k = int(data[0]), int(data[1])
    q = deque(int(x) for x in data[2:2 + n])
    st = []
    for _ in range(k):                 # 1. first k onto the stack
        st.append(q.popleft())
    while st:                          # 2. back into the queue, reversed
        q.append(st.pop())
    for _ in range(n - k):             # 3. the rest goes behind them
        q.append(q.popleft())
    print(' '.join(map(str, q)))


main()
