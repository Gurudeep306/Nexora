import sys


def main():
    v = sys.stdin.buffer.read().split()
    n = int(v[0])
    a = list(map(int, v[1:1 + n]))
    ans = [0] * n
    st = []
    for i, x in enumerate(a):
        while st and a[st[-1]] < x:     # today is their first warmer day
            j = st.pop()
            ans[j] = i - j
        st.append(i)                    # today waits too
    print(' '.join(map(str, ans)))


main()
