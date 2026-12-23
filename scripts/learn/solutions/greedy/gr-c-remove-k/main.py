import sys

num, k = sys.stdin.read().split()
k = int(k)
st = []
for d in num:
    while k and st and st[-1] > d:   # a bigger digit before a smaller one
        st.pop()
        k -= 1
    st.append(d)
if k:
    st = st[:-k]               # leftover removals from the end
print(''.join(st).lstrip('0') or '0')
