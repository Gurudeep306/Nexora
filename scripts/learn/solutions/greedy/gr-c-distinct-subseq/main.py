import sys

s = sys.stdin.readline().strip()
last = {c: i for i, c in enumerate(s)}
st = []
inside = set()
for i, c in enumerate(s):
    if c in inside:            # already placed earlier
        continue
    while st and st[-1] > c and last[st[-1]] > i:
        inside.discard(st.pop())   # it comes again later
    st.append(c)
    inside.add(c)
print(''.join(st))
