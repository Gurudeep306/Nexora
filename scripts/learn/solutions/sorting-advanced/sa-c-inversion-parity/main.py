import sys


def main():
    v = list(map(int, sys.stdin.buffer.read().split()))
    n, p = v[0], v[1:1 + v[0]]
    seen = bytearray(n + 1)
    cycles = 0
    for i in range(1, n + 1):
        if not seen[i]:
            cycles += 1
            j = i
            while not seen[j]:
                seen[j] = 1
                j = p[j - 1]
    print('EVEN' if (n - cycles) % 2 == 0 else 'ODD')


main()
