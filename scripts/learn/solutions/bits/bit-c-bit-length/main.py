import sys

data = sys.stdin.read().split()
print('\n'.join(str(int(s).bit_length()) for s in data[1:1 + int(data[0])]))
