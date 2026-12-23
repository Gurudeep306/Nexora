import sys


def main():
    v = sys.stdin.buffer.read().split()
    r, c, q = int(v[0]), int(v[1]), int(v[2])
    M = [list(map(int, v[3 + i * c:3 + (i + 1) * c])) for i in range(r)]
    out = []
    for t in v[3 + r * c:3 + r * c + q]:
        x = int(t)
        i, j, cnt = r - 1, 0, 0
        while i >= 0 and j < c:
            if M[i][j] <= x:
                cnt += i + 1
                j += 1
            else:
                i -= 1
        out.append(cnt)
    sys.stdout.write('\n'.join(map(str, out)) + '\n')


main()
