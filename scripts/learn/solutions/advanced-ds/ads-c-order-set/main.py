import sys
import random

def main():
    data = sys.stdin.buffer.read().split()
    q = int(data[0])
    L, R, key, pri, sz = [0], [0], [0], [0.0], [0]          # node 0 = empty

    def split(t, k):                                        # (keys < k, keys >= k)
        if not t:
            return 0, 0
        if key[t] < k:
            a, b = split(R[t], k)
            R[t] = a
            sz[t] = 1 + sz[L[t]] + sz[a]
            return t, b
        a, b = split(L[t], k)
        L[t] = b
        sz[t] = 1 + sz[b] + sz[R[t]]
        return a, t

    def merge(a, b):                                        # every key of a < every key of b
        if not a or not b:
            return a or b
        if pri[a] > pri[b]:
            R[a] = merge(R[a], b)
            sz[a] = 1 + sz[L[a]] + sz[R[a]]
            return a
        L[b] = merge(a, L[b])
        sz[b] = 1 + sz[L[b]] + sz[R[b]]
        return b

    root, out, idx = 0, [], 1
    for _ in range(q):
        t, x = int(data[idx]), int(data[idx + 1])
        idx += 2
        if t == 1:
            node = root
            while node and key[node] != x:
                node = L[node] if x < key[node] else R[node]
            if node:
                continue                                    # already in the set
            L.append(0); R.append(0); key.append(x); pri.append(random.random()); sz.append(1)
            a, b = split(root, x)
            root = merge(merge(a, len(key) - 1), b)
        elif t == 2:
            a, b = split(root, x)
            _, b = split(b, x + 1)                          # drop x, if it was there
            root = merge(a, b)
        elif t == 3:
            if x > sz[root]:
                out.append(-1)
                continue
            node = root
            while True:
                if x <= sz[L[node]]:
                    node = L[node]
                elif x == sz[L[node]] + 1:
                    break
                else:
                    x -= sz[L[node]] + 1
                    node = R[node]
            out.append(key[node])
        else:
            node, c = root, 0
            while node:
                if key[node] < x:
                    c += sz[L[node]] + 1
                    node = R[node]
                else:
                    node = L[node]
            out.append(c)
    sys.stdout.write('\n'.join(map(str, out)) + ('\n' if out else ''))

main()
