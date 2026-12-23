import sys


def binary(n, out):
    if n >= 2:
        binary(n // 2, out)    # the higher digits first
    out.append(str(n % 2))     # then the last bit


data = sys.stdin.read().split()
res = []
for x in data[1:1 + int(data[0])]:
    digits = []
    binary(int(x), digits)
    res.append(''.join(digits))
print('\n'.join(res))
