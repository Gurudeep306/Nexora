import sys

v = sys.stdin.buffer.read().split()
n = int(v[0])
seen, out = set(), []
for x in v[1:1 + n]:
    if x not in seen:          # the first time this value appears
        seen.add(x)
        out.append(x.decode())
print(' '.join(out))
