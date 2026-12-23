import sys


def main():
    data = sys.stdin.buffer.read().split()
    n, q = int(data[0]), int(data[1])
    out = []
    for t in data[2:2 + q]:
        k = int(t)
        p = (k - 1) // 2 if k > 0 else -1
        l = 2 * k + 1 if 2 * k + 1 < n else -1
        r = 2 * k + 2 if 2 * k + 2 < n else -1
        out.append(f'{p} {l} {r} {(k + 1).bit_length()}')   # level = bit length of k + 1
    print('\n'.join(out))


main()
