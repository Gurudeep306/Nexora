import sys


def main():
    w = sys.stdin.readline().strip()
    first = {(0, 0): -1}
    a = b = c = best = 0
    for j, ch in enumerate(w):
        if ch == 'a':
            a += 1
        elif ch == 'b':
            b += 1
        else:
            c += 1
        key = (a - b, b - c)
        f = first.get(key)
        if f is None:
            first[key] = j
        elif j - f > best:
            best = j - f
    print(best)


main()
