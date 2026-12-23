import sys

MOD = 10 ** 9 + 7
data = sys.stdin.read().split()
r, c = int(data[0]), int(data[1])
row = [0] * c
row[0] = 1                             # one way to stand at the start (if free)
for i in range(r):
    s = data[2 + i]
    for j in range(c):
        if s[j] == '#':
            row[j] = 0                 # no route enters a wall
        elif j:
            row[j] = (row[j] + row[j - 1]) % MOD
print(row[-1])
