import sys
from collections import deque


def main():
    data = sys.stdin.buffer.read().split()
    n, m = int(data[0]), int(data[1])
    q = deque((int(data[2 + i]), i) for i in range(n))   # (priority, job)
    cnt = [0] * 10
    for p, _ in q:
        cnt[p] += 1
    minutes = 0
    while True:
        p, i = q.popleft()
        if any(cnt[x] for x in range(p + 1, 10)):
            q.append((p, i))              # a more urgent job waits: go to the back
            continue
        minutes += 1
        cnt[p] -= 1
        if i == m:
            break
    print(minutes)


main()
