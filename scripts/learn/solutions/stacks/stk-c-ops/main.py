import sys

def main():
    data = sys.stdin.read().split('\n')
    q = int(data[0])
    st, out = [], []
    for line in data[1:1 + q]:
        p = line.split()
        if p[0] == 'push':
            st.append(int(p[1]))
        elif p[0] == 'pop':
            out.append(str(st.pop()) if st else 'EMPTY')
        elif p[0] == 'top':
            out.append(str(st[-1]) if st else 'EMPTY')
        else:
            out.append(str(len(st)))
    print('\n'.join(out))

main()
