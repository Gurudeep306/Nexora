import sys


def main():
    lines = sys.stdin.read().split('\n')
    n = int(lines[0])
    recs = [lines[1 + i].split() for i in range(n)]
    recs.sort(key=lambda r: -int(r[1]))     # sort is stable
    print('\n'.join(f"{a} {b}" for a, b in recs))


main()
