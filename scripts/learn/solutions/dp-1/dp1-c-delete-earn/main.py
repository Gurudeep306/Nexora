import sys

v = list(map(int, sys.stdin.buffer.read().split()))
a = v[1:1 + v[0]]
gain = [0] * (max(a) + 1)
for x in a:
    gain[x] += x                       # take all copies of x
prev2 = prev1 = 0
for g in gain:                         # the robber over values
    prev2, prev1 = prev1, max(prev1, prev2 + g)
print(prev1)
