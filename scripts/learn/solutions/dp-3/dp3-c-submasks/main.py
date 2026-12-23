mask = int(input())
out = []
sub = mask
while True:
    out.append(sub)
    if sub == 0:
        break
    sub = (sub - 1) & mask
print(len(out))
print(' '.join(map(str, out)))
