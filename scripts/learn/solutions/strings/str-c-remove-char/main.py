s = input().strip()
c = input().strip()
out = []
for x in s:
    if x != c:
        out.append(x)
print(''.join(out))
