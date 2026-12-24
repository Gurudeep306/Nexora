import sys


def main():
    data = sys.stdin.buffer.read().split()
    n = int(data[0])
    a = data[1:1 + n]
    out, st = [], [(0, n - 1)]
    while st:
        lo, hi = st.pop()
        if lo > hi:
            continue
        m = (lo + hi) // 2
        out.append(a[m].decode())
        st.append((m + 1, hi))  # right pushed first, so the left range comes out first
        st.append((lo, m - 1))
    print(' '.join(out))


main()
