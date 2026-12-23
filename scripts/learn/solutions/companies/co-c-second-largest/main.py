import sys

v = sys.stdin.buffer.read().split()
n = int(v[0])
first = second = -1                       # values are >= 1, so -1 means "none"
for x in map(int, v[1:1 + n]):
    if x > first:
        first, second = x, first          # a new largest pushes the old one down
    elif first > x > second:
        second = x                        # strictly between the two
print(second)
