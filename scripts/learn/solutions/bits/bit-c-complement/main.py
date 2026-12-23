import sys

data = sys.stdin.read().split()
out = []
for s in data[1:1 + int(data[0])]:
    n = int(s)
    if n == 0:
        out.append('1')
    else:
        mask = (1 << n.bit_length()) - 1   # ones over the bits that matter
        out.append(str(n ^ mask))
print('\n'.join(out))
