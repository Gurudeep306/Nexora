import sys


def gcd(a, b):
    if b == 0:
        return a              # base case
    return gcd(b, a % b)


data = sys.stdin.read().split()
t = int(data[0])
print('\n'.join(str(gcd(int(data[1 + 2 * i]), int(data[2 + 2 * i]))) for i in range(t)))
