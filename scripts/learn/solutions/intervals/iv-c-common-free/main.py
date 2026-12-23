import sys


def main():
    v = sys.stdin.buffer.read().split()
    k, D = int(v[0]), int(v[1])
    p, busy = 2, []
    for _ in range(k):
        m = int(v[p])
        busy += [(int(v[p + 1 + 2 * i]), int(v[p + 2 + 2 * i])) for i in range(m)]
        p += 1 + 2 * m
    busy.sort()
    out, t = [], 0
    for s, e in busy:
        if s > t:
            out.append((t, s))
        t = max(t, e)
    if t < D:
        out.append((t, D))
    sys.stdout.write(str(len(out)) + '\n' + ''.join(f"{a} {b}\n" for a, b in out))


main()
