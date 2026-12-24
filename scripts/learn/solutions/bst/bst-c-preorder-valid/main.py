import sys


def main():
    data = sys.stdin.buffer.read().split()
    n = int(data[0])
    st, low = [], None
    for t in data[1:1 + n]:
        x = int(t)
        if low is not None and x < low:
            print('NO')
            return
        while st and st[-1] < x:
            low = st.pop()
        st.append(x)
    print('YES')


main()
