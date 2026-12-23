import sys

def main():
    v = sys.stdin.buffer.read().split()
    n = int(v[0])
    a = list(map(int, v[1:1 + n]))
    res = [0] * n
    st = []
    for i, x in enumerate(a):
        while st and a[st[-1]] < x:
            j = st.pop()
            res[j] = i - j       # day i is the first warmer one
        st.append(i)
    print(' '.join(map(str, res)))

main()
