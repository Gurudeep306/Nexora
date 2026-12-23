import sys

s = sys.stdin.readline().strip()
st = [0]                   # running sum per nesting level
for c in s:
    if c == '(':
        st.append(0)
    else:
        v = st.pop()
        st[-1] += max(2 * v, 1)
print(st[0])
