import sys

data = sys.stdin.read().split()
t = int(data[0])
out = []
for i in range(t):
    l, r = int(data[1 + 2 * i]), int(data[2 + 2 * i])
    s = 0
    while l != r:            # keep only the shared prefix
        l >>= 1
        r >>= 1
        s += 1
    out.append(str(l << s))
print('\n'.join(out))
