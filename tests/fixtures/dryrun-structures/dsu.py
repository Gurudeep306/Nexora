parent = list(range(5))
def find(x):
    while parent[x] != x:
        x = parent[x]
    return x
def union(a, b):
    ra, rb = find(a), find(b)
    if ra != rb:
        parent[rb] = ra
union(0, 1)
union(1, 2)
union(3, 4)
print(find(2), find(4))
