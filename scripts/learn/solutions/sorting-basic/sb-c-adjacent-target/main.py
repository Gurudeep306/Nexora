import sys


def main():
    a, b = sys.stdin.read().split()
    pos = {}
    for i, c in enumerate(b):
        pos.setdefault(c, []).append(i)
    used = {}
    p = []
    for c in a:
        k = used.get(c, 0)
        p.append(pos[c][k])
        used[c] = k + 1
    inv = 0
    for i in range(len(p)):
        x = p[i]
        inv += sum(1 for y in p[i + 1:] if y < x)
    print(inv)


main()
