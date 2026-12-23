import sys


def main():
    v = sys.stdin.buffer.read().split()
    n = int(v[0])
    iv = sorted((int(v[1 + 2 * i]), int(v[2 + 2 * i])) for i in range(n))
    ok = all(iv[i][0] >= iv[i - 1][1] for i in range(1, n))
    print('YES' if ok else 'NO')


main()
