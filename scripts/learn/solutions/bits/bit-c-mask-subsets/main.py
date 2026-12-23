n = int(input())
out = []
for mask in range(1, 1 << n):
    out.append(' '.join(str(i + 1) for i in range(n) if mask >> i & 1))   # bit i: item i+1 is in
print('\n'.join(out))
