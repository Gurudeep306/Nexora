import sys
from collections import deque

t = sys.stdin.read().split()
begin, end = t[0], t[1]
n = int(t[2])
words = set(t[3:3 + n])
LETTERS = 'abcdefghijklmnopqrstuvwxyz'


def solve():
    if end not in words:
        return 0
    dist = {begin: 1}  # counted in words, so the start is 1
    q = deque([begin])
    while q:
        w = q.popleft()
        if w == end:
            return dist[w]
        for i in range(len(w)):
            pre, post = w[:i], w[i + 1:]
            for ch in LETTERS:
                x = pre + ch + post  # every one-letter change, then one set lookup
                if x in words and x not in dist:
                    dist[x] = dist[w] + 1
                    q.append(x)
    return 0


print(solve())
