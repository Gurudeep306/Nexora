import sys


def sorted_keys(key):
    """Build a BST by insertion (node 0 is the root) and return its inorder."""
    n = len(key)
    L = [-1] * n
    R = [-1] * n
    for i in range(1, n):
        k, cur = key[i], 0
        while True:
            if k < key[cur]:
                if L[cur] < 0:
                    L[cur] = i
                    break
                cur = L[cur]
            else:
                if R[cur] < 0:
                    R[cur] = i
                    break
                cur = R[cur]
    out, st, cur = [], [], 0
    while cur >= 0 or st:
        while cur >= 0:
            st.append(cur)
            cur = L[cur]
        cur = st.pop()
        out.append(key[cur])
        cur = R[cur]
    return out


def main():
    data = sys.stdin.buffer.read().split()
    n = int(data[0])
    a = [int(x) for x in data[1:1 + n]]
    m = int(data[1 + n])
    b = [int(x) for x in data[2 + n:2 + n + m]]
    x, y = sorted_keys(a), sorted_keys(b)
    out, i, j = [], 0, 0
    while i < n or j < m:
        if j == m or (i < n and x[i] <= y[j]):
            out.append(x[i])
            i += 1
        else:
            out.append(y[j])
            j += 1
    print(' '.join(map(str, out)))


main()
