import sys

def typed(s):
    st = []
    for c in s:
        if c == '#':
            if st:
                st.pop()
        elif 'a' <= c <= 'z':
            st.append(c)
    return st

a, b = sys.stdin.read().split('\n')[:2]
print('YES' if typed(a) == typed(b) else 'NO')
