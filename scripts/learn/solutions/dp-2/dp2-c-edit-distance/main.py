import sys

a, b = sys.stdin.read().split()
m = len(b)
prev = list(range(m + 1))                     # insert j letters
for i, ca in enumerate(a, 1):
    cur = [i] + [0] * m                       # delete i letters
    for j in range(1, m + 1):
        if ca == b[j - 1]:
            cur[j] = prev[j - 1]              # keep
        else:
            x, y, z = prev[j], cur[j - 1], prev[j - 1]
            if y < x:
                x = y
            if z < x:
                x = z
            cur[j] = x + 1                    # delete, insert or replace
    prev = cur
print(prev[m])
