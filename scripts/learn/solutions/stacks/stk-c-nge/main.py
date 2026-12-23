import sys

def main():
    v = sys.stdin.buffer.read().split()
    n = int(v[0])
    a = list(map(int, v[1:1 + n]))
    res = [-1] * n
    st = []                      # indices waiting, values decreasing
    for i, x in enumerate(a):
        while st and a[st[-1]] < x:
            res[st.pop()] = x
        st.append(i)
    print(' '.join(map(str, res)))

main()
