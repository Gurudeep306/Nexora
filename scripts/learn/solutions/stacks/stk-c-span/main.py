import sys

def main():
    v = sys.stdin.buffer.read().split()
    n = int(v[0])
    a = list(map(int, v[1:1 + n]))
    res, st = [], []             # days with decreasing prices
    for i, x in enumerate(a):
        while st and a[st[-1]] <= x:
            st.pop()
        res.append(i - st[-1] if st else i + 1)
        st.append(i)
    print(' '.join(map(str, res)))

main()
