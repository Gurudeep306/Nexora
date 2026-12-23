import sys

def main():
    v = sys.stdin.buffer.read().split()
    n = int(v[0])
    a = list(map(int, v[1:1 + n]))
    res = [0] * n
    st = []
    for i in range(n - 1, -1, -1):
        cnt = 0
        while st and st[-1] < a[i]:
            st.pop()
            cnt += 1
        if st:
            cnt += 1             # the first taller person blocks the rest
        res[i] = cnt
        st.append(a[i])
    print(' '.join(map(str, res)))

main()
