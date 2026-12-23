import sys

s = sys.stdin.readline().strip()
last = {c: i for i, c in enumerate(s)}
st, used = [], set()
for i, c in enumerate(s):
    if c in used:
        continue
    while st and st[-1] > c and last[st[-1]] > i:   # it can be picked up again later
        used.discard(st.pop())
    st.append(c)
    used.add(c)
print(''.join(st))
