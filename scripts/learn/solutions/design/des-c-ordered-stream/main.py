import sys


def main():
    t = sys.stdin.read().split()
    n, k = int(t[0]), int(t[1])
    vals = [None] * (n + 2)
    ptr = 1
    out = []
    for i in range(k):
        vals[int(t[2 + 2 * i])] = t[3 + 2 * i]
        chunk = []
        while ptr <= n and vals[ptr] is not None:   # release the run that is ready
            chunk.append(vals[ptr])
            ptr += 1
        out.append(' '.join(chunk) if chunk else '-')
    print('\n'.join(out))


main()
