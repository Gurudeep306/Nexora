import sys


def main():
    data = sys.stdin.buffer.read().split()
    n, q = int(data[0]), int(data[1])
    size = 1
    while size < n:
        size *= 2
    t = [0] * (2 * size)                          # leaves at size .. size + n - 1
    for i in range(n):
        t[size + i] = int(data[2 + i])
    for v in range(size - 1, 0, -1):
        t[v] = t[2 * v] + t[2 * v + 1]
    out = []
    pos = 2 + n
    for _ in range(q):
        if data[pos] == b'1':
            v = size + int(data[pos + 1]) - 1
            t[v] = int(data[pos + 2])
            pos += 3
            v //= 2
            while v:
                t[v] = t[2 * v] + t[2 * v + 1]
                v //= 2
        else:
            need = int(data[pos + 1])
            pos += 2
            if t[1] < need:
                out.append(-1)
                continue
            v = 1
            while v < size:
                if t[2 * v] >= need:              # the answer is on the left
                    v = 2 * v
                else:                             # take the left half, go right
                    need -= t[2 * v]
                    v = 2 * v + 1
            out.append(v - size + 1)
    print('\n'.join(map(str, out)))


main()
