import sys

data = sys.stdin.read().split()
out = []
for s in data[1:1 + int(data[0])]:
    n, c = int(s), 0
    while n:
        n &= n - 1       # clear the lowest 1 bit
        c += 1
    out.append(str(c))
print('\n'.join(out))
