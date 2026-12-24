import sys


def main():
    data = sys.stdin.buffer.read().split()
    n, lim = int(data[0]), int(data[1])
    a = list(map(int, data[2:2 + n]))
    mx, mn = [a], [a]
    k = 1
    while 1 << k <= n:
        h = 1 << (k - 1)
        mx.append(list(map(max, mx[-1], mx[-1][h:])))
        mn.append(list(map(min, mn[-1], mn[-1][h:])))
        k += 1

    def spread(l, r):                             # max - min of a[l..r], O(1)
        k = (r - l + 1).bit_length() - 1
        s = r - (1 << k) + 1
        return max(mx[k][l], mx[k][s]) - min(mn[k][l], mn[k][s])

    best = l = 0
    for r in range(n):
        while spread(l, r) > lim:                 # shrink until calm
            l += 1
        best = max(best, r - l + 1)
    print(best)


main()
