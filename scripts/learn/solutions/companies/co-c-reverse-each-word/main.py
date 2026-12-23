line = input().strip()
print(' '.join(w[::-1] for w in line.split(' ')))   # each word on its own
