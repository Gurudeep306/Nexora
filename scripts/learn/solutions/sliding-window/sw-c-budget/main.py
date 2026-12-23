import sys


def main():
    data = sys.stdin.read().split()
    B, x, y = int(data[0]), data[1], data[2]
    c = [abs(ord(p) - ord(q)) for p, q in zip(x, y)]
    l = cost = best = 0
    for r in range(len(c)):
        cost += c[r]
        while cost > B:
            cost -= c[l]
            l += 1
        if r - l + 1 > best:
            best = r - l + 1
    print(best)


main()
