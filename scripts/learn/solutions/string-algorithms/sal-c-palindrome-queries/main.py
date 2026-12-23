import sys


def main():
    data = sys.stdin.buffer.read().split()
    s = data[0]
    q = int(data[1])
    m = 2 * len(s) + 1
    t = bytearray(m)                    # 0 is the separator
    t[1::2] = s
    d = [0] * m
    l, r = 0, -1
    for i in range(m):
        k = 0 if i > r else min(d[l + r - i], r - i)
        while i - k - 1 >= 0 and i + k + 1 < m and t[i - k - 1] == t[i + k + 1]:
            k += 1
        d[i] = k
        if i + k > r:
            l, r = i - k, i + k
    out = []
    for j in range(q):
        a, b = int(data[2 + 2 * j]), int(data[3 + 2 * j])
        out.append('YES' if d[a + b + 1] >= b - a + 1 else 'NO')
    sys.stdout.write('\n'.join(out) + '\n')


main()
