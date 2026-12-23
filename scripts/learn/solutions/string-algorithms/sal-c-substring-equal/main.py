import sys

M1, M2, B1, B2 = 67108859, 67108837, 131, 137


def main():
    data = sys.stdin.buffer.read().split()
    s = data[0]
    n, q = len(s), int(data[1])
    h1 = [0] * (n + 1); h2 = [0] * (n + 1)
    p1 = [1] * (n + 1); p2 = [1] * (n + 1)
    for i in range(n):
        c = s[i]
        h1[i + 1] = (h1[i] * B1 + c) % M1
        h2[i + 1] = (h2[i] * B2 + c) % M2
        p1[i + 1] = p1[i] * B1 % M1
        p2[i + 1] = p2[i] * B2 % M2
    out = []
    k = 2
    for _ in range(q):
        a, b, c, d = int(data[k]), int(data[k + 1]), int(data[k + 2]), int(data[k + 3])
        k += 4
        L = b - a + 1
        ok = (L == d - c + 1
              and (h1[b + 1] - h1[a] * p1[L]) % M1 == (h1[d + 1] - h1[c] * p1[L]) % M1
              and (h2[b + 1] - h2[a] * p2[L]) % M2 == (h2[d + 1] - h2[c] * p2[L]) % M2)
        out.append('YES' if ok else 'NO')
    sys.stdout.write('\n'.join(out) + '\n')


main()
