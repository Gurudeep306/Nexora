import sys
from bisect import bisect_left, insort

def main():
    data = sys.stdin.buffer.read().split()
    n, q = int(data[0]), int(data[1])
    a = [int(x) for x in data[2:2 + n]]
    B = 1
    while B * B < n:
        B += 1
    blocks = [sorted(a[i:i + B]) for i in range(0, n, B)]   # each block kept sorted
    out, idx = [], 2 + n
    for _ in range(q):
        if data[idx] == b'1':
            i, x = int(data[idx + 1]) - 1, int(data[idx + 2])
            idx += 3
            blk = blocks[i // B]
            del blk[bisect_left(blk, a[i])]
            insort(blk, x)
            a[i] = x
        else:
            l, r, x = int(data[idx + 1]) - 1, int(data[idx + 2]) - 1, int(data[idx + 3])
            idx += 4
            c = 0
            while l <= r and l % B:
                c += a[l] >= x; l += 1
            while l + B - 1 <= r:
                blk = blocks[l // B]
                c += len(blk) - bisect_left(blk, x)    # values >= x in a whole block
                l += B
            while l <= r:
                c += a[l] >= x; l += 1
            out.append(c)
    sys.stdout.write('\n'.join(map(str, out)) + '\n')

main()
