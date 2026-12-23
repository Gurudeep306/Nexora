import sys
from collections import defaultdict


def main():
    data = sys.stdin.read().split()
    n = int(data[0])
    g = defaultdict(list)
    for w in data[1:1 + n]:
        g[''.join(sorted(w))].append(w)
    groups = sorted(sorted(v) for v in g.values())
    print(len(groups))
    print('\n'.join(' '.join(v) for v in groups))


main()
