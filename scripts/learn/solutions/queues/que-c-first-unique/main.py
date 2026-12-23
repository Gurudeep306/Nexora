import sys
from collections import deque


def main():
    s = sys.stdin.readline().strip()
    cnt = [0] * 26
    q = deque()
    out = []
    for c in s:
        cnt[ord(c) - 97] += 1
        q.append(c)
        while q and cnt[ord(q[0]) - 97] > 1:     # repeated: never unique again
            q.popleft()
        out.append(q[0] if q else '#')
    print(''.join(out))


main()
