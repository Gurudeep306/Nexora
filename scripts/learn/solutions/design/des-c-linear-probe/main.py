import sys


def main():
    t = sys.stdin.read().split()
    m, q = int(t[0]), int(t[1])
    table = [-1] * m                      # -1 = empty
    out = []
    for j in range(q):
        op, x = t[2 + 2 * j], int(t[3 + 2 * j])
        i, probes = x % m, 1
        while table[i] != -1 and table[i] != x:   # walk to x or a gap
            i = (i + 1) % m
            probes += 1
        if op == 'insert':
            if table[i] == -1:
                table[i] = x
            out.append(str(probes))
        else:
            out.append(f"{'found' if table[i] == x else 'missing'} {probes}")
    print('\n'.join(out))


main()
