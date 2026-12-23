import sys


def main():
    data = sys.stdin.read().split()
    n = int(data[0])
    groups = {}  # sorted letters -> words
    for w in data[1:1 + n]:
        groups.setdefault(''.join(sorted(w)), []).append(w)
    gs = sorted(sorted(g) for g in groups.values())  # by first word (then the rest)
    print(len(gs))
    print('\n'.join(' '.join(g) for g in gs))


main()
