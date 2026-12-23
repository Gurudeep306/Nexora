import sys
from collections import defaultdict


def main():
    v = sys.stdin.buffer.read().split()
    n, k = int(v[0]), int(v[1])
    a = v[2:2 + n]
    cnt = defaultdict(int)
    for x in a[:k]:
        cnt[x] += 1
    out = [len(cnt)]
    for i in range(k, n):
        cnt[a[i]] += 1            # the new day enters
        old = a[i - k]
        cnt[old] -= 1             # the old day leaves
        if cnt[old] == 0:
            del cnt[old]
        out.append(len(cnt))
    print(' '.join(map(str, out)))


main()
