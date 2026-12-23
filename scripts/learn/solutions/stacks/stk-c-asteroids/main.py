import sys

def main():
    v = sys.stdin.buffer.read().split()
    n = int(v[0])
    a = list(map(int, v[1:1 + n]))
    st = []
    for x in a:
        alive = True
        while alive and x < 0 and st and st[-1] > 0:   # a head-on meeting
            if st[-1] < -x:
                st.pop()                               # the right-mover explodes
            else:
                if st[-1] == -x:
                    st.pop()
                alive = False
        if alive:
            st.append(x)
    print(' '.join(map(str, st)) if st else 'EMPTY')

main()
