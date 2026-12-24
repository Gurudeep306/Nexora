import sys


def main():
    data = sys.stdin.buffer.read().split()
    n, q, s = int(data[0]), int(data[1]), data[2]
    size = 1
    while size < n:
        size *= 2
    t = [0] * (2 * size)                          # number of switches on in each node's range
    for i in range(n):
        t[size + i] = s[i] - 48                   # bytes: '0' is 48
    for v in range(size - 1, 0, -1):
        t[v] = t[2 * v] + t[2 * v + 1]
    out = []
    pos = 3
    for _ in range(q):
        k, x = data[pos], int(data[pos + 1])
        pos += 2
        if k == b'1':
            v = size + x - 1
            t[v] ^= 1
            v //= 2
            while v:
                t[v] = t[2 * v] + t[2 * v + 1]
                v //= 2
        elif t[1] < x:
            out.append(-1)
        else:
            v = 1
            while v < size:
                if t[2 * v] >= x:                 # the k-th one is on the left
                    v = 2 * v
                else:                             # skip the left's ones
                    x -= t[2 * v]
                    v = 2 * v + 1
            out.append(v - size + 1)
    print('\n'.join(map(str, out)))


main()
