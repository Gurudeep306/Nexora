import sys


def main():
    v = list(map(int, sys.stdin.buffer.read().split()))
    n = v[0]
    a = v[1:1 + n]
    home = [0] * n
    for p, i in enumerate(sorted(range(n), key=lambda i: a[i])):
        home[i] = p
    seen = [False] * n
    cycles = 0
    for i in range(n):
        if seen[i]:
            continue
        cycles += 1
        j = i
        while not seen[j]:
            seen[j] = True
            j = home[j]
    print(n - cycles)


main()
