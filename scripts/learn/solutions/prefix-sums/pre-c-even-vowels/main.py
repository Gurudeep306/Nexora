import sys


def main():
    w = sys.stdin.readline().strip()
    bit = {'a': 1, 'e': 2, 'i': 4, 'o': 8, 'u': 16}
    first = [None] * 32
    first[0] = -1
    mask = best = 0
    for j, ch in enumerate(w):
        mask ^= bit.get(ch, 0)
        f = first[mask]
        if f is None:
            first[mask] = j
        elif j - f > best:
            best = j - f
    print(best)


main()
