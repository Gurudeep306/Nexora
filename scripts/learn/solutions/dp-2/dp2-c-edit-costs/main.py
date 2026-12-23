import sys

ins, dele, rep, a, b = sys.stdin.read().split()
I, D, R = int(ins), int(dele), int(rep)
m = len(b)
prev = [j * I for j in range(m + 1)]
for i, ca in enumerate(a, 1):
    cur = [i * D] + [0] * m
    for j in range(1, m + 1):
        if ca == b[j - 1]:
            cur[j] = prev[j - 1]
        else:
            x, y, z = prev[j] + D, cur[j - 1] + I, prev[j - 1] + R
            if y < x:
                x = y
            if z < x:
                x = z
            cur[j] = x
    prev = cur
print(prev[m])
