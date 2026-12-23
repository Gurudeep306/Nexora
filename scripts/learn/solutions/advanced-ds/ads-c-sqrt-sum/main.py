import sys

def main():
    data = sys.stdin.buffer.read().split()
    n, q = int(data[0]), int(data[1])
    a = [int(x) for x in data[2:2 + n]]
    B = 1
    while B * B < n:
        B += 1
    block = [0] * ((n + B - 1) // B)
    for i, x in enumerate(a):
        block[i // B] += x
    out, idx = [], 2 + n
    for _ in range(q):
        if data[idx] == b'1':
            i, x = int(data[idx + 1]) - 1, int(data[idx + 2])
            block[i // B] += x - a[i]
            a[i] = x
        else:
            l, r, s = int(data[idx + 1]) - 1, int(data[idx + 2]) - 1, 0
            while l <= r and l % B:                    # loose cells, left
                s += a[l]; l += 1
            while l + B - 1 <= r:                      # whole blocks
                s += block[l // B]; l += B
            while l <= r:                              # loose cells, right
                s += a[l]; l += 1
            out.append(s)
        idx += 3
    sys.stdout.write('\n'.join(map(str, out)) + '\n')

main()
