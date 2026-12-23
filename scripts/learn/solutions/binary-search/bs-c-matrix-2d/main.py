import sys


def main():
    v = sys.stdin.buffer.read().split()
    r, c, q = int(v[0]), int(v[1]), int(v[2])
    M = [list(map(int, v[3 + i * c:3 + (i + 1) * c])) for i in range(r)]
    out = []
    for t in v[3 + r * c:3 + r * c + q]:
        x = int(t)
        i, j, ok = 0, c - 1, False
        while i < r and j >= 0:
            val = M[i][j]
            if val == x:
                ok = True
                break
            if val > x:
                j -= 1
            else:
                i += 1
        out.append('YES' if ok else 'NO')
    sys.stdout.write('\n'.join(out) + '\n')


main()
