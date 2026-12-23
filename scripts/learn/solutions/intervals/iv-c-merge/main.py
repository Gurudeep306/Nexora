import sys


def main():
    v = sys.stdin.buffer.read().split()
    n = int(v[0])
    iv = sorted((int(v[1 + 2 * i]), int(v[2 + 2 * i])) for i in range(n))
    out = []
    for s, e in iv:
        if out and s <= out[-1][1]:
            if e > out[-1][1]:
                out[-1][1] = e
        else:
            out.append([s, e])
    sys.stdout.write(str(len(out)) + '\n' + '\n'.join(f"{s} {e}" for s, e in out) + '\n')


main()
