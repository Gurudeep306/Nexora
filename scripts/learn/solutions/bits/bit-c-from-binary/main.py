import sys

data = sys.stdin.read().split()
out = []
for s in data[1:1 + int(data[0])]:
    v = 0
    for c in s:
        v = v << 1 | (c == '1')   # double, then add the new digit
    out.append(str(v))
print('\n'.join(out))
