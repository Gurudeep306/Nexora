import sys

def main():
    v = sys.stdin.buffer.read().split()
    n = int(v[0])
    a = list(map(int, v[1:1 + n]))
    MOD = 10**9 + 7
    L, R, st = [0] * n, [0] * n, []
    for i in range(n):                   # previous strictly smaller
        while st and a[st[-1]] >= a[i]:
            st.pop()
        L[i] = i - (st[-1] if st else -1)
        st.append(i)
    st = []
    for i in range(n - 1, -1, -1):       # next smaller or equal
        while st and a[st[-1]] > a[i]:
            st.pop()
        R[i] = (st[-1] if st else n) - i
        st.append(i)
    print(sum(a[i] * L[i] * R[i] for i in range(n)) % MOD)

main()
