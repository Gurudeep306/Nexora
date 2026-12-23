import sys


def main():
    lines = sys.stdin.read().split()
    n = int(lines[0])
    vs = lines[1:1 + n]
    vs.sort(key=lambda v: tuple(int(p) for p in v.split('.')))
    print('\n'.join(vs))


main()
