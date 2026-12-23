n = int(input())
f = [0, 1]
c = [1, 1]
for i in range(2, n + 1):
    f.append(f[-1] + f[-2])
    c.append(1 + c[-1] + c[-2])     # this call + both subtrees
print(f[n], c[n])
