import sys

num, k = sys.stdin.read().split()
k = int(k)
st = []                    # kept digits
for d in num:
    while k and st and st[-1] > d:
        st.pop()           # drop a bigger digit before a smaller one
        k -= 1
    st.append(d)
if k:
    st = st[:-k]           # leftover deletions come off the end
print(''.join(st).lstrip('0') or '0')
