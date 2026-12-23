a = input().strip()
b = input().strip()


def part(s, i):
    v = 0
    while i < len(s) and s[i] != '.':
        v = v * 10 + (ord(s[i]) - 48)
        i += 1
    return v, i + 1


i = j = 0
r = 0
while (i < len(a) or j < len(b)) and r == 0:
    x, i = part(a, i)
    y, j = part(b, j)
    if x != y:
        r = -1 if x < y else 1
print(r)
