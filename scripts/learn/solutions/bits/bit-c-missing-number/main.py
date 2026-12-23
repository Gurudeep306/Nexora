import sys

data = list(map(int, sys.stdin.read().split()))
n = data[0]
x = 0
for i in range(n + 1):
    x ^= i               # everything that should be there
for v in data[1:1 + n]:
    x ^= v               # everything that is there cancels
print(x)
