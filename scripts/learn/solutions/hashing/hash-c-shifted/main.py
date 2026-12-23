import sys
from collections import defaultdict


def key_of(w):
    d = ord(w[0]) - 97
    return ''.join(chr((ord(c) - 97 - d) % 26 + 97) for c in w)


def main():
    data = sys.stdin.read().split()
    n = int(data[0])
    g = defaultdict(list)
    for w in data[1:1 + n]:
        g[key_of(w)].append(w)
    groups = sorted(sorted(v) for v in g.values())
    print(len(groups))
    print('\n'.join(' '.join(v) for v in groups))


main()
