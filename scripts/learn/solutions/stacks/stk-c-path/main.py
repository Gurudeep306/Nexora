import sys

st = []                    # folders from the root down
for part in sys.stdin.readline().strip().split('/'):
    if part == '..':
        if st:
            st.pop()
    elif part and part != '.':
        st.append(part)
print('/' + '/'.join(st))
