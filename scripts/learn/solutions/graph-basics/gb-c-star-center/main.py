import sys

data = sys.stdin.buffer.read().split()
a, b, c, d = int(data[2]), int(data[3]), int(data[4]), int(data[5])
# the centre is the only node shared by the first two edges
print(a if a == c or a == d else b)
