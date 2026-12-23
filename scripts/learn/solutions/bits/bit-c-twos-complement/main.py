import sys

data = sys.stdin.read().split()
t = int(data[0])
out = []
for i in range(1, t + 1):
    x = int(data[i])
    out.append(format(x & 0xFFFFFFFF, '032b'))   # mask to the 32 stored bits
print('\n'.join(out))
