import sys
from collections import Counter


def main():
    v = sys.stdin.buffer.read().split()
    n, k = int(v[0]), int(v[1])
    cnt = Counter(map(int, v[2:2 + n]))
    order = sorted(cnt.items(), key=lambda p: (-p[1], p[0]))   # more requests, then smaller song
    print(' '.join(str(song) for song, _ in order[:k]))


main()
