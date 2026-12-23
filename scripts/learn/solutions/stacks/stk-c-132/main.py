import sys

def main():
    v = sys.stdin.buffer.read().split()
    n = int(v[0])
    a = list(map(int, v[1:1 + n]))
    st, third = [], float('-inf')    # third = the best "2" so far
    for x in reversed(a):
        if x < third:
            print('YES')             # x is the "1"
            return
        while st and st[-1] < x:
            third = st.pop()
        st.append(x)
    print('NO')

main()
