import sys
import random

def main():
    data = sys.stdin.buffer.read().split()
    n, m = int(data[0]), int(data[1])
    L, R, sz, rev = [0] * (n + 1), [0] * (n + 1), [0] * (n + 1), [False] * (n + 1)   # node 0 = empty
    val = [0] + [int(x) for x in data[2:2 + n]]
    sm = val[:]
    pri = [0.0] + [random.random() for _ in range(n)]

    def push(t):                                 # hand the reverse flag to the children
        if rev[t]:
            L[t], R[t] = R[t], L[t]
            rev[L[t]] = not rev[L[t]]
            rev[R[t]] = not rev[R[t]]
            rev[t] = False

    def pull(t):
        sz[t] = 1 + sz[L[t]] + sz[R[t]]
        sm[t] = val[t] + sm[L[t]] + sm[R[t]]

    def split(t, k):                             # (the first k elements, the rest)
        if not t:
            return 0, 0
        push(t)
        if sz[L[t]] < k:
            a, b = split(R[t], k - sz[L[t]] - 1)
            R[t] = a
            pull(t)
            return t, b
        a, b = split(L[t], k)
        L[t] = b
        pull(t)
        return a, t

    def merge(a, b):                             # a's elements come first
        if not a or not b:
            return a or b
        if pri[a] > pri[b]:
            push(a)
            R[a] = merge(R[a], b)
            pull(a)
            return a
        push(b)
        L[b] = merge(a, L[b])
        pull(b)
        return b

    def collect(t):                              # in-order, without recursion
        out, st = [], []
        while t or st:
            while t:
                push(t)
                st.append(t)
                t = L[t]
            t = st.pop()
            out.append(val[t])
            t = R[t]
        return out

    # build in O(n) with a stack along the right spine (positions are already in order)
    root, spine = 0, []
    for i in range(1, n + 1):
        sz[i] = 1
        last = 0
        while spine and pri[spine[-1]] < pri[i]:
            last = spine.pop()
            pull(last)
        L[i] = last
        if spine:
            R[spine[-1]] = i
        spine.append(i)
    for t in reversed(spine):
        pull(t)
    root = spine[0] if spine else 0
    idx = 2 + n
    out = []
    for _ in range(m):
        t, l, r = int(data[idx]), int(data[idx + 1]), int(data[idx + 2])
        idx += 3
        a, rest = split(root, l - 1)
        b, c = split(rest, r - l + 1)            # b = the piece l..r
        if t == 1:
            rev[b] = not rev[b]                  # reversing keeps the sum
        else:
            out.append(sm[b])
        root = merge(merge(a, b), c)
    sys.stdout.write('\n'.join(map(str, out)) + ('\n' if out else ''))

main()
