import sys

s = sys.stdin.readline().strip()
st, kill = [], set()
for i, c in enumerate(s):
    if c == '(':
        st.append(i)
    elif c == ')':
        if st:
            st.pop()
        else:
            kill.add(i)        # a ')' with no partner
kill.update(st)                # '(' left open at the end
out = ''.join(c for i, c in enumerate(s) if i not in kill)
print(out or 'EMPTY')
