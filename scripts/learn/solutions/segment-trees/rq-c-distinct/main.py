import sys


def main():
    data = sys.stdin.buffer.read().split()
    n, q = int(data[0]), int(data[1])
    a = data[2:2 + n]                              # values only need equality: keep the raw bytes
    L = [int(x) for x in data[2 + n::2]]
    R = [int(x) for x in data[3 + n::2]]
    order = sorted(range(q), key=R.__getitem__)
    fw = [0] * (n + 1)

    def add(i, d):
        while i <= n:
            fw[i] += d
            i += i & -i

    def prefix(i):
        s = 0
        while i > 0:
            s += fw[i]
            i -= i & -i
        return s

    last = {}                                     # value -> its last position so far
    ans = [0] * q
    k = 0
    for i in range(1, n + 1):
        v = a[i - 1]
        if v in last:
            add(last[v], -1)                      # move the mark to i
        add(i, 1)
        last[v] = i
        while k < q and R[order[k]] == i:
            j = order[k]
            ans[j] = prefix(i) - prefix(L[j] - 1)
            k += 1
    print('\n'.join(map(str, ans)))


main()
