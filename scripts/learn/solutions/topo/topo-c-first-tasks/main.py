import sys

data = sys.stdin.buffer.read().split()
n, m = int(data[0]), int(data[1])
ind = [0] * (n + 1)
for i in range(m):
    ind[int(data[3 + 2 * i])] += 1  # one more arrow points into v
res = [x for x in range(1, n + 1) if ind[x] == 0]
print(len(res))
if res:
    print(' '.join(map(str, res)))
