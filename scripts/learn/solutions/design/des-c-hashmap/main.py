import sys

B = 100003                       # a prime number of buckets


def main():
    t = sys.stdin.read().split()
    q = int(t[0])
    bucket = [[] for _ in range(B)]     # each bucket: a list of [key, value]
    p = 1
    out = []
    for _ in range(q):
        op, k = t[p], int(t[p + 1])
        p += 2
        b = bucket[k % B]
        at = next((i for i, kv in enumerate(b) if kv[0] == k), -1)
        if op == 'put':
            v = t[p]
            p += 1
            if at >= 0:
                b[at][1] = v
            else:
                b.append([k, v])
        elif op == 'get':
            out.append(b[at][1] if at >= 0 else '-1')
        elif at >= 0:
            b[at] = b[-1]                # swap with the last, then shrink
            b.pop()
    print('\n'.join(out) if out else 'NONE')


main()
