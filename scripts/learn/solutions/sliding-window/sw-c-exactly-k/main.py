import sys


def at_most(a, k):
    if k <= 0:
        return 0
    cnt = {}
    l = count = 0
    for r, x in enumerate(a):
        cnt[x] = cnt.get(x, 0) + 1
        while len(cnt) > k:
            y = a[l]
            if cnt[y] == 1:
                del cnt[y]
            else:
                cnt[y] -= 1
            l += 1
        count += r - l + 1
    return count


def main():
    v = list(map(int, sys.stdin.buffer.read().split()))
    n, k = v[0], v[1]
    a = v[2:2 + n]
    print(at_most(a, k) - at_most(a, k - 1))


main()
