import sys

v = list(map(int, sys.stdin.buffer.read().split()))
n = v[0]
reach = 0
ok = True
for i in range(n):
    if i > reach:              # square i is cut off
        ok = False
        break
    reach = max(reach, i + v[1 + i])
print("YES" if ok else "NO")
