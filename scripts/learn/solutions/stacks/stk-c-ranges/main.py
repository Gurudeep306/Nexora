import sys

def main():
    v = sys.stdin.buffer.read().split()
    n = int(v[0])
    a = list(map(int, v[1:1 + n]))
    def sum_min(b):
        L, R, st = [0] * n, [0] * n, []
        for i in range(n):
            while st and b[st[-1]] >= b[i]:
                st.pop()
            L[i] = i - (st[-1] if st else -1)
            st.append(i)
        st = []
        for i in range(n - 1, -1, -1):
            while st and b[st[-1]] > b[i]:
                st.pop()
            R[i] = (st[-1] if st else n) - i
            st.append(i)
        return sum(b[i] * L[i] * R[i] for i in range(n))
    print(-sum_min([-x for x in a]) - sum_min(a))   # sum of maxes minus sum of mins

main()
