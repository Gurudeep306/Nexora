import sys

data = sys.stdin.read().split()
n = int(data[0])
keys = set()
for w in data[1:1 + n]:
    keys.add(''.join(sorted(w)))
print(len(keys))
