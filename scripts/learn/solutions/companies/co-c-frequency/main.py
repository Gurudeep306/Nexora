import sys

v = sys.stdin.buffer.read().split()
n = int(v[0])
cnt = {}                                   # a dict keeps insertion order
for x in map(int, v[1:1 + n]):
    cnt[x] = cnt.get(x, 0) + 1
print('\n'.join(f'{x} {k}' for x, k in cnt.items()))
