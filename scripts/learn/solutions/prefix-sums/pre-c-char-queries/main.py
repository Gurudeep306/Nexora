import sys


def main():
    data = sys.stdin.buffer.read().split()
    s = data[0]
    q = int(data[1])
    n = len(s)
    C = [[0] * (n + 1) for _ in range(26)]
    for c in range(26):
        row, ch, run = C[c], 97 + c, 0
        for i in range(n):
            run += s[i] == ch
            row[i + 1] = run
    out = []
    p = 2
    for _ in range(q):
        l, r, c = int(data[p]), int(data[p + 1]), data[p + 2][0] - 97
        p += 3
        out.append(C[c][r + 1] - C[c][l])
    print('\n'.join(map(str, out)))


main()
