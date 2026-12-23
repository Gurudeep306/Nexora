import sys

s = sys.stdin.readline().strip()
st = [-1]                  # a wall before the string
best = 0
for i, c in enumerate(s):
    if c == '(':
        st.append(i)
        continue
    st.pop()
    if not st:
        st.append(i)       # unmatched ')' is the new wall
    else:
        best = max(best, i - st[-1])
print(best)
