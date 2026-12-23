import sys

def main():
    data = sys.stdin.buffer.read().split()
    n, q = int(data[0]), int(data[1])
    a = [int(x) for x in data[2:2 + n]]
    ql = [int(x) - 1 for x in data[2 + n::2]]
    qr = [int(x) - 1 for x in data[3 + n::2]]
    B = 1
    while B * B < n:
        B += 1

    def key(i):
        b = ql[i] // B
        return (b, -qr[i] if b & 1 else qr[i])   # odd blocks sweep r downwards

    cnt = [0] * (max(a) + 1)
    cur = 0                       # (k + 1)² − k² = 2k + 1, so a copy of x changes the power by (2k + 1)·x
    ans = [0] * q
    L, R = 0, -1
    for i in sorted(range(q), key=key):
        l, r = ql[i], qr[i]
        while R < r:                         # grow first ...
            R += 1; x = a[R]
            cur += (2 * cnt[x] + 1) * x
            cnt[x] += 1
        while L > l:
            L -= 1; x = a[L]
            cur += (2 * cnt[x] + 1) * x
            cnt[x] += 1
        while R > r:                         # ... then shrink
            x = a[R]; R -= 1
            cnt[x] -= 1
            cur -= (2 * cnt[x] + 1) * x
        while L < l:
            x = a[L]; L += 1
            cnt[x] -= 1
            cur -= (2 * cnt[x] + 1) * x
        ans[i] = cur
    sys.stdout.write('\n'.join(map(str, ans)) + '\n')

main()
