import sys

data = sys.stdin.buffer.read().split()
n = int(data[0])
seen = [-1] * n
seen[0] = 0
s = 0
for i in range(1, n + 1):
    s = (s + int(data[i])) % n
    if seen[s] != -1:
        print(seen[s] + 1, i)
        break
    seen[s] = i
