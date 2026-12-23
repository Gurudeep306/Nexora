import sys

data = list(map(int, sys.stdin.read().split()))
out = []
for x in data[1:1 + data[0]]:
    c = x & -x                     # lowest 1 bit
    r = x + c                      # carry through the lowest block of ones
    out.append(str((((r ^ x) >> 2) // c) | r))
print('\n'.join(out))
