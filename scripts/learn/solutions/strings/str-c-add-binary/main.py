a = input().strip()
b = input().strip()
i, j, carry = len(a) - 1, len(b) - 1, 0
out = []
while i >= 0 or j >= 0 or carry:
    total = carry
    if i >= 0:
        total += ord(a[i]) - 48
        i -= 1
    if j >= 0:
        total += ord(b[j]) - 48
        j -= 1
    out.append(str(total % 2))
    carry = total // 2
print(''.join(reversed(out)))
