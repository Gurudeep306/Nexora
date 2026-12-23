import sys

EMPTY, TOMB = -1, -2


def main():
    data = sys.stdin.buffer.read().split()
    m, q = int(data[0]), int(data[1])
    t = [EMPTY] * m

    def search(k):
        """(slot of k or -1, first tombstone or -1, empty slot where it stopped or -1, probes)"""
        p, tomb = k % m, -1
        for probes in range(1, m + 1):
            if t[p] == EMPTY:
                return -1, tomb, p, probes
            if t[p] == k:
                return p, tomb, -1, probes
            if t[p] == TOMB and tomb < 0:
                tomb = p
            p = (p + 1) % m
        return -1, tomb, -1, m

    out = []
    for i in range(q):
        op, k = data[2 + 2 * i], int(data[3 + 2 * i])
        at, tomb, stop, probes = search(k)
        if op == b'I':
            if at < 0:
                t[tomb if tomb >= 0 else stop] = k
        elif op == b'D':
            if at >= 0:
                t[at] = TOMB
        else:
            out.append(('FOUND ' if at >= 0 else 'ABSENT ') + str(probes))
    print('\n'.join(out))


main()
