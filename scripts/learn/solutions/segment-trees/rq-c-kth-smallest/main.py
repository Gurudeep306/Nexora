import sys


def main():
    data = sys.stdin.buffer.read().split()
    q = int(data[0])
    M = 1 << 20                                   # covers values up to 10^6
    fw = [0] * (M + 1)
    total = 0
    out = []
    for j in range(q):
        op, x = data[1 + 2 * j], int(data[2 + 2 * j])
        if op == b'+' or op == b'-':
            d = 1 if op == b'+' else -1
            total += d
            while x <= M:
                fw[x] += d
                x += x & -x
        elif total < x:
            out.append(-1)
        else:
            pos, k, step = 0, x, M
            while step:                           # Fenwick walk: largest pos with count(pos) < k
                if pos + step <= M and fw[pos + step] < k:
                    pos += step
                    k -= fw[pos]
                step >>= 1
            out.append(pos + 1)
    print('\n'.join(map(str, out)))


main()
