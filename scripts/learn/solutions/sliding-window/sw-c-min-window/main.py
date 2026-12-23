import sys


def main():
    data = sys.stdin.read().split()
    s, t = data[0], data[1]
    need = [0] * 128
    for ch in t:
        need[ord(ch)] += 1
    missing = len(t)
    l = bl = 0
    best = len(s) + 1
    for r, ch in enumerate(s):
        c = ord(ch)
        if need[c] > 0:
            missing -= 1
        need[c] -= 1
        while missing == 0:
            if r - l + 1 < best:
                best, bl = r - l + 1, l
            d = ord(s[l])
            need[d] += 1
            if need[d] > 0:
                missing += 1
            l += 1
    print('NONE' if best > len(s) else s[bl:bl + best])


main()
