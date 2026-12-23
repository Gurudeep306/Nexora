import sys

def main():
    data = sys.stdin.buffer.read().split()
    n, q = int(data[0]), int(data[1])
    a = [int(x) for x in data[2:2 + n]]
    pos = {x: i for i, x in enumerate(sorted(set(a)))}
    a = [pos[x] for x in a]               # values become 0 .. n-1
    ql = [int(x) - 1 for x in data[2 + n::2]]
    qr = [int(x) - 1 for x in data[3 + n::2]]
    B = 1
    while B * B < n:
        B += 1

    def key(i):
        b = ql[i] // B
        return (b, -qr[i] if b & 1 else qr[i])   # odd blocks sweep r downwards

    cnt = [0] * (n + 1)
    of = [0] * (n + 2)                   # of[k] = values seen exactly k times
    cur = 0                       # of[k] counts values seen exactly k times, so the maximum can step down after a removal
    ans = [0] * q
    L, R = 0, -1
    for i in sorted(range(q), key=key):
        l, r = ql[i], qr[i]
        while R < r:                         # grow first ...
            R += 1; x = a[R]
            k = cnt[x]
            of[k] -= 1; of[k + 1] += 1; cnt[x] = k + 1
            if k + 1 > cur: cur = k + 1
        while L > l:
            L -= 1; x = a[L]
            k = cnt[x]
            of[k] -= 1; of[k + 1] += 1; cnt[x] = k + 1
            if k + 1 > cur: cur = k + 1
        while R > r:                         # ... then shrink
            x = a[R]; R -= 1
            k = cnt[x]
            of[k] -= 1; of[k - 1] += 1; cnt[x] = k - 1
            if k == cur and of[k] == 0: cur = k - 1
        while L < l:
            x = a[L]; L += 1
            k = cnt[x]
            of[k] -= 1; of[k - 1] += 1; cnt[x] = k - 1
            if k == cur and of[k] == 0: cur = k - 1
        ans[i] = cur
    sys.stdout.write('\n'.join(map(str, ans)) + '\n')

main()
