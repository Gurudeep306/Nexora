import sys


def main():
    s = sys.stdin.read().split()[0]
    n = len(s)
    pi = [0] * n
    for i in range(1, n):
        j = pi[i - 1]
        while j and s[i] != s[j]:
            j = pi[j - 1]
        if s[i] == s[j]:
            j += 1
        pi[i] = j
    out, b = [], pi[-1]
    while b:                            # walk the border chain
        out.append(b)
        b = pi[b - 1]
    out.reverse()
    sys.stdout.write(f"{len(out)}\n{' '.join(map(str, out))}\n")


main()
