import sys

def main():
    lines = sys.stdin.read().split('\n')
    q = int(lines[0])
    st, out = [], []          # cells are (value, minimum at push time)
    for line in lines[1:1 + q]:
        p = line.split()
        if p[0] == 'push':
            x = int(p[1])
            st.append((x, min(x, st[-1][1]) if st else x))
        elif p[0] == 'pop':
            if st:
                st.pop()
            else:
                out.append('EMPTY')
        elif p[0] == 'top':
            out.append(str(st[-1][0]) if st else 'EMPTY')
        else:
            out.append(str(st[-1][1]) if st else 'EMPTY')
    print('\n'.join(out) if out else 'NONE')

main()
