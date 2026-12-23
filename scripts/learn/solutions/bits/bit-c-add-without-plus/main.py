import sys

M = 0xFFFFFFFF
data = list(map(int, sys.stdin.read().split()))
out = []
for k in range(data[0]):
    a, b = data[1 + 2 * k] & M, data[2 + 2 * k] & M   # work inside a 32-bit word
    while b:
        carry = ((a & b) << 1) & M     # where 1 + 1 makes a carry
        a ^= b                         # the sum without carries
        b = carry
    out.append(str(a - (1 << 32) if a >> 31 else a))   # back to signed
print('\n'.join(out))
