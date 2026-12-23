import sys

def main():
    data = sys.stdin.buffer.read().split()
    n, q = int(data[0]), int(data[1])
    a = [int(x) for x in data[2:2 + n]]
    B = 1
    while B * B < n:
        B += 1
    nb = (n + B - 1) // B
    bsum, lazy = [0] * nb, [0] * nb          # lazy[b]: added to every cell of block b
    for i, x in enumerate(a):
        bsum[i // B] += x
    out, idx = [], 2 + n
    for _ in range(q):
        t, l, r = int(data[idx]), int(data[idx + 1]) - 1, int(data[idx + 2]) - 1
        idx += 3
        if t == 1:
            x = int(data[idx]); idx += 1
            while l <= r and l % B:
                a[l] += x; bsum[l // B] += x; l += 1
            while l + B - 1 <= r:
                lazy[l // B] += x; l += B
            while l <= r:
                a[l] += x; bsum[l // B] += x; l += 1
        else:
            s = 0
            while l <= r and l % B:
                s += a[l] + lazy[l // B]; l += 1
            while l + B - 1 <= r:
                b = l // B
                s += bsum[b] + lazy[b] * B; l += B
            while l <= r:
                s += a[l] + lazy[l // B]; l += 1
            out.append(s)
    sys.stdout.write('\n'.join(map(str, out)) + '\n')

main()
