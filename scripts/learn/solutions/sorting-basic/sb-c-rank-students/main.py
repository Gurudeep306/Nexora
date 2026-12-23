import sys


def main():
    lines = sys.stdin.read().split('\n')
    n = int(lines[0])
    recs = []
    for i in range(n):
        name, m = lines[1 + i].split()
        recs.append((name, int(m)))
    recs.sort(key=lambda r: (-r[1], r[0]))
    print('\n'.join(f"{a} {b}" for a, b in recs))


main()
