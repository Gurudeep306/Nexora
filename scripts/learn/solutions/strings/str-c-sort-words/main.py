import sys

data = sys.stdin.read().split()
n = int(data[0])
words = sorted(data[1:1 + n], key=lambda w: (len(w), w))
print(' '.join(words))
