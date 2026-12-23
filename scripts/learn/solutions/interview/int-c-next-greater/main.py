import sys


def main():
    v = sys.stdin.buffer.read().split()
    n = int(v[0])
    a = list(map(int, v[1:1 + n]))
    ans = [-1] * n
    st = []
    for i, x in enumerate(a):
        while st and a[st[-1]] < x:    # x is their first taller student
            ans[st.pop()] = x
        st.append(i)                   # i waits for its answer
    print(' '.join(map(str, ans)))


main()
