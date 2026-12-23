import sys

a = int(sys.stdin.read().split()[0])
count = 0
for v in (2000, 500, 200, 100, 50, 20, 10, 5, 2, 1):
    count += a // v      # as many of this note as fit
    a %= v               # what is still owed
print(count)
