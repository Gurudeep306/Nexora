import sys
from math import gcd


def main():
    data = sys.stdin.buffer.read().split()
    n, q = int(data[0]), int(data[1])
    st = [list(map(int, data[2:2 + n]))]          # st[k][i] covers a[i .. i + 2^k - 1]
    k = 1
    while 1 << k <= n:
        prev, h = st[-1], 1 << (k - 1)
        st.append([gcd(x, y) for x, y in zip(prev, prev[h:])])
        k += 1
    out = []
    pos = 2 + n
    for _ in range(q):
        l, r = int(data[pos]) - 1, int(data[pos + 1]) - 1
        pos += 2
        k = (r - l + 1).bit_length() - 1
        row = st[k]
        x, y = row[l], row[r - (1 << k) + 1]      # two blocks that cover l..r
        out.append(gcd(x, y))
    print('\n'.join(map(str, out)))


main()
