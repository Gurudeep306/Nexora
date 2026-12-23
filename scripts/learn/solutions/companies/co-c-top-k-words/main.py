import sys
from collections import Counter

data = sys.stdin.read().split()
n, k = int(data[0]), int(data[1])
cnt = Counter(data[2:2 + n])
top = sorted(cnt.items(), key=lambda p: (-p[1], p[0]))[:k]   # count down, then word up
print('\n'.join(f'{w} {c}' for w, c in top))
