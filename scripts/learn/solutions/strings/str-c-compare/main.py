a = input().strip()
b = input().strip()
i = 0
while i < len(a) and i < len(b) and a[i] == b[i]:
    i += 1
if i == len(a) and i == len(b):
    r = '='
elif i == len(a):
    r = '<'
elif i == len(b):
    r = '>'
else:
    r = '<' if a[i] < b[i] else '>'
print(r)
