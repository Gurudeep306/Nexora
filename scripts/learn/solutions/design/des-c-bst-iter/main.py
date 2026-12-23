import sys


def main():
    t = sys.stdin.read().split()
    n = int(t[0])
    key = [int(x) for x in t[1:1 + n]]
    L, R = [-1] * n, [-1] * n
    for i in range(1, n):
        cur = 0                         # walk down from the root to insert
        while True:
            side = L if key[i] < key[cur] else R
            if side[cur] < 0:
                side[cur] = i
                break
            cur = side[cur]
    st = []

    def push_left(x):
        while x >= 0:
            st.append(x)
            x = L[x]

    push_left(0)
    q = int(t[1 + n])
    out = []
    for op in t[2 + n:2 + n + q]:
        if op == 'hasNext':
            out.append('true' if st else 'false')
        elif not st:
            out.append('NONE')
        else:
            x = st.pop()
            out.append(str(key[x]))
            push_left(R[x])             # the right subtree comes next
    print('\n'.join(out))


main()
