import sys


def main():
    v = list(map(int, sys.stdin.buffer.read().split()))
    n, k = v[0], v[1]
    a = v[2:2 + n]
    cnt = {}
    for x in a[:k]:
        cnt[x] = cnt.get(x, 0) + 1
    out = [len(cnt)]
    for r in range(k, n):
        x = a[r]
        cnt[x] = cnt.get(x, 0) + 1
        d = a[r - k]
        if cnt[d] == 1:
            del cnt[d]
        else:
            cnt[d] -= 1
        out.append(len(cnt))
    print(' '.join(map(str, out)))


main()
