import sys
from collections import Counter

s = sys.stdin.read().split()[0]
used = set()
dels = 0
for f in sorted(Counter(s).values(), reverse=True):   # largest counts first
    while f > 0 and f in used:                         # slide down to a free count
        f -= 1
        dels += 1
    if f:
        used.add(f)
print(dels)
