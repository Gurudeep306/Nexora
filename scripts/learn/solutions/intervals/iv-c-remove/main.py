import sys


def main():
    v = sys.stdin.buffer.read().split()
    n = int(v[0])
    a, b = int(v[1 + 2 * n]), int(v[2 + 2 * n])
    out = []
    for i in range(n):
        s, e = int(v[1 + 2 * i]), int(v[2 + 2 * i])
        if e <= a or s >= b:
            out.append((s, e))
        else:
            if s < a:
                out.append((s, a))
            if e > b:
                out.append((b, e))
    sys.stdout.write(str(len(out)) + '\n' + ''.join(f"{s} {e}\n" for s, e in out))


main()
