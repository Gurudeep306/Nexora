import sys


def main():
    data = sys.stdin.buffer.read().split()
    n = int(data[0])
    a = list(map(int, data[1:1 + n]))
    rank = {v: i + 1 for i, v in enumerate(sorted(set(a)))}
    m = len(rank)
    fw = [0] * (m + 1)
    ans = [0] * n
    for i in range(n - 1, -1, -1):
        r = rank[a[i]]
        s, k = 0, r - 1                           # values to the right, strictly smaller
        while k > 0:
            s += fw[k]
            k -= k & -k
        ans[i] = s
        k = r
        while k <= m:
            fw[k] += 1
            k += k & -k
    print(' '.join(map(str, ans)))


main()
