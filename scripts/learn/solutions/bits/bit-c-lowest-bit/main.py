import sys

data = sys.stdin.read().split()
print('\n'.join(str(int(s) & -int(s)) for s in data[1:1 + int(data[0])]))   # lowest 1 bit
