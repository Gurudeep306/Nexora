import sys

data = sys.stdin.read().split()
x = 0
for v in data[1:1 + int(data[0])]:
    x ^= int(v)          # pairs cancel: a ^ a = 0
print(x)
