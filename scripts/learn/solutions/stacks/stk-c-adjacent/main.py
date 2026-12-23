import sys

s, k = sys.stdin.read().split()
k = int(k)
st = []                    # runs: [letter, count]
for c in s:
    if st and st[-1][0] == c:
        st[-1][1] += 1
        if st[-1][1] == k:
            st.pop()       # the run disappears
    else:
        st.append([c, 1])
print(''.join(c * n for c, n in st) or 'EMPTY')
