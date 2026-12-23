import sys

PAIR = {')': '(', ']': '[', '}': '{'}

def balanced(s):
    st = []
    for c in s:
        if c in '([{':
            st.append(c)
        elif not st or st.pop() != PAIR[c]:
            return False
    return not st

print('YES' if balanced(sys.stdin.readline().strip()) else 'NO')
