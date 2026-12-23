import sys

data = sys.stdin.read().split()
out = []
for s in data[1:1 + int(data[0])]:
    x, ans = int(s), 0
    for _ in range(32):
        ans = (ans << 1) | (x & 1)   # take x's lowest bit, push it onto ans
        x >>= 1
    out.append(str(ans))
print('\n'.join(out))
