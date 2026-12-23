import sys

data = sys.stdin.read().split()
out = []
for s in data[1:1 + int(data[0])]:
    v = int(s, 2)
    out.append(str(v - 256 if v >= 128 else v))   # top bit worth -128
print('\n'.join(out))
