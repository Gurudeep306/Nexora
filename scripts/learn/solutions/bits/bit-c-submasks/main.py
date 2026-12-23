m = int(input())
out = []
sub = m
while True:
    out.append(str(sub))
    if sub == 0:
        break
    sub = (sub - 1) & m     # next smaller submask
print('\n'.join(out))
