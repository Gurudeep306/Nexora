from math import comb

N, K = input().split()[0], int(input())
L = len(N)
tot = used = 0
for i, ch in enumerate(N):
    dig = int(ch)
    tail = L - 1 - i
    for d in range(dig):                # a smaller digit frees the tail
        k = K - used - (1 if d else 0)
        if 0 <= k <= tail:
            tot += comb(tail, k) * 9 ** k
    used += 1 if dig else 0
    if used > K:
        break
if used == K:                           # N itself
    tot += 1
print(tot)
