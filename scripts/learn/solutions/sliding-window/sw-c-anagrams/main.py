import sys


def main():
    data = sys.stdin.read().split()
    s, p = data[0], data[1]
    n, m = len(s), len(p)
    need = [0] * 26
    for ch in p:
        need[ord(ch) - 97] += 1
    have = [0] * 26
    ok = sum(1 for c in range(26) if need[c] == 0)
    out = []
    for r in range(n):
        c = ord(s[r]) - 97
        if have[c] == need[c]:
            ok -= 1
        have[c] += 1
        if have[c] == need[c]:
            ok += 1
        if r >= m:
            d = ord(s[r - m]) - 97
            if have[d] == need[d]:
                ok -= 1
            have[d] -= 1
            if have[d] == need[d]:
                ok += 1
        if r >= m - 1 and ok == 26:
            out.append(r - m + 1)
    print(len(out))
    if out:
        print(' '.join(map(str, out)))


main()
