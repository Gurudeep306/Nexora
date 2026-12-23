import sys


def main():
    v = sys.stdin.buffer.read().split()
    n = int(v[0])
    pre = [0] * (n + 1)
    for i in range(n):
        pre[i + 1] = pre[i] + int(v[1 + i])
    q = int(v[1 + n])
    out = []
    p = 2 + n
    for _ in range(q):
        l, r = int(v[p]), int(v[p + 1])
        p += 2
        out.append(pre[r + 1] - pre[l])   # overs l..r
    print('\n'.join(map(str, out)))


main()
