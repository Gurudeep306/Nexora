import sys


def main():
    v = list(map(int, sys.stdin.buffer.read().split()))
    n, k = v[0], v[1]
    a = v[2:2 + n]
    total = n * (n + 1) // 2
    few = 0
    if k > 1:
        cnt = {}
        l = 0
        for r in range(n):
            x = a[r]
            cnt[x] = cnt.get(x, 0) + 1
            while len(cnt) > k - 1:
                y = a[l]
                if cnt[y] == 1:
                    del cnt[y]
                else:
                    cnt[y] -= 1
                l += 1
            few += r - l + 1
    print(total - few)


main()
