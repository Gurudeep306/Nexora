n = int(input())
out = []
while n > 0:
    n -= 1
    out.append(chr(ord('A') + n % 26))
    n //= 26
print(''.join(reversed(out)))
