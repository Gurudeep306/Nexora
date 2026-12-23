import sys

v = list(map(int, sys.stdin.buffer.read().split()))
n, N = v[0], v[1]
a = v[2:2 + n]
miss, i, patches = 1, 0, 0          # 1 … miss − 1 are payable
while miss <= N:
    if i < n and a[i] <= miss:
        miss += a[i]
        i += 1
    else:
        miss += miss                # add a coin worth miss
        patches += 1
print(patches)
