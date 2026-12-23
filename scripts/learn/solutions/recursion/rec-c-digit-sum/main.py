import sys


def ds(n):
    if n == 0:
        return 0                   # base case
    return n % 10 + ds(n // 10)    # last digit + the rest


data = sys.stdin.read().split()
print('\n'.join(str(ds(int(x))) for x in data[1:1 + int(data[0])]))
