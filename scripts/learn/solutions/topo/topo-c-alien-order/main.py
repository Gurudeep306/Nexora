import sys
import heapq

data = sys.stdin.read().split()
k = int(data[0])
words = data[1:1 + k]
letters = sorted(set(''.join(words)))
adj = {c: set() for c in letters}
bad = False
for a, b in zip(words, words[1:]):
    for x, y in zip(a, b):
        if x != y:
            adj[x].add(y)  # the first difference is the only fact this pair gives
            break
    else:
        if len(a) > len(b):  # "abc" before "ab" can never be sorted
            bad = True
ind = {c: 0 for c in letters}
for c in letters:
    for d in adj[c]:
        ind[d] += 1
heap = [c for c in letters if ind[c] == 0]
heapq.heapify(heap)
out = []
while heap:
    c = heapq.heappop(heap)
    out.append(c)
    for d in adj[c]:
        ind[d] -= 1
        if ind[d] == 0:
            heapq.heappush(heap, d)
print('IMPOSSIBLE' if bad or len(out) < len(letters) else ''.join(out))
