import sys

def main():
    v = sys.stdin.buffer.read().split()
    n = int(v[0])
    pushed, popped = v[1:1 + n], v[1 + n:1 + 2 * n]
    st, j = [], 0
    for x in pushed:
        st.append(x)
        while st and st[-1] == popped[j]:   # pop as soon as it is wanted
            st.pop()
            j += 1
    print('YES' if j == n else 'NO')

main()
