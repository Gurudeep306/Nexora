import sys


def main():
    data = sys.stdin.buffer.read().split()
    n = int(data[0])
    m = [data[1 + r * n:1 + (r + 1) * n] for r in range(n)]
    for r in range(n):
        for c in range(r + 1, n):
            m[r][c], m[c][r] = m[c][r], m[r][c]  # transpose
    for row in m:
        row.reverse()  # then mirror each row
    sys.stdout.write('\n'.join(b' '.join(row).decode() for row in m) + '\n')


main()
