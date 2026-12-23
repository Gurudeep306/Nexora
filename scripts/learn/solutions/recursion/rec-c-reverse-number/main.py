import sys


def rev(n):
    acc = 0                       # rev(n, acc) as a loop
    while n > 0:
        acc = acc * 10 + n % 10
        n //= 10
    return acc


data = sys.stdin.read().split()
print('\n'.join(str(rev(int(x))) for x in data[1:1 + int(data[0])]))
