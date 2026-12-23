import sys

data = sys.stdin.buffer.read().split()
n, q = int(data[0]), int(data[1])
parent = list(range(n + 1))
size = [1] * (n + 1)
money = [0] + [int(x) for x in data[2:2 + n]]


def find(x):
    while parent[x] != x:
        parent[x] = parent[parent[x]]
        x = parent[x]
    return x


out = []
i = 2 + n
for _ in range(q):
    k = data[i]
    if k == b'1':
        a, b = find(int(data[i + 1])), find(int(data[i + 2]))
        i += 3
        if a != b:
            if size[a] < size[b]:
                a, b = b, a
            parent[b] = a
            size[a] += size[b]
            money[a] += money[b]
    elif k == b'2':
        out.append(money[find(int(data[i + 1]))])
        i += 2
    else:
        money[find(int(data[i + 1]))] += int(data[i + 2])
        i += 3
print('\n'.join(map(str, out)))
