import sys
from collections import Counter


def main():
    s = sys.stdin.readline().strip()
    c = Counter(s)
    first = {}
    for i, ch in enumerate(s):
        first.setdefault(ch, i)
    # letters in order of first appearance, then a stable sort by count
    order = sorted(first, key=lambda ch: first[ch])
    order.sort(key=lambda ch: -c[ch])
    print(''.join(ch * c[ch] for ch in order))


main()
