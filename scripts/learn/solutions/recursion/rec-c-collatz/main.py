import sys


def steps(n):
    c = 0                              # the tail call, written as a loop
    while n != 1:
        n = n // 2 if n % 2 == 0 else 3 * n + 1
        c += 1
    return c


data = sys.stdin.read().split()
print('\n'.join(str(steps(int(x))) for x in data[1:1 + int(data[0])]))
